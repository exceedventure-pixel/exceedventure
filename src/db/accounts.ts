import { fingerprint, hashPassword, newToken, passwordMatches } from './passwords'
import { query, transaction } from './pool'
import { TABLES } from './schema'
import { systemDb } from './store'
import type { AccountCollection, SessionUser } from './types'

/**
 * Signing in, staying signed in, and getting back in.
 *
 * A session is a random token in the browser and a row in the database holding
 * its fingerprint. Nothing to verify or decode: the row is there, or it is not.
 * Signing out deletes it.
 */

export const SESSION_SECONDS = 2 * 60 * 60
const RESET_SECONDS = 60 * 60
const MAX_ATTEMPTS = 5
const LOCK_MINUTES = 10

const tableOf = (collection: AccountCollection) => TABLES[collection].table

/** The account id, or null for a wrong password, unknown email or locked account. */
export const checkPassword = async (
  collection: AccountCollection,
  email: string,
  password: string,
): Promise<number | null> => {
  const table = tableOf(collection)
  const [account] = await query<{
    id: number
    hash: string | null
    salt: string | null
    locked: boolean
  }>(
    `select id, hash, salt, coalesce(lock_until > now(), false) as locked from "${table}" where email = $1`,
    [email.trim().toLowerCase()],
  )

  const ok = await passwordMatches(password, account)
  if (!account || account.locked) return null

  if (ok) {
    // Re-checks the lock, so guesses fired in parallel cannot slip past it.
    const [open] = await query<{ id: number }>(
      `update "${table}" set login_attempts = 0, lock_until = null
       where id = $1 and (lock_until is null or lock_until <= now()) returning id`,
      [account.id],
    )
    return open?.id ?? null
  }

  // Five wrong guesses lock the account for ten minutes; an old lock starts over.
  await query(
    `update "${table}" set
       login_attempts = case when lock_until <= now() then 1 else coalesce(login_attempts, 0) + 1 end,
       lock_until = case
         when lock_until <= now() then null
         when coalesce(login_attempts, 0) + 1 >= $2 then now() + make_interval(mins => $3)
         else lock_until end
     where id = $1`,
    [account.id, MAX_ATTEMPTS, LOCK_MINUTES],
  )
  return null
}

/** Returns the token to put in the cookie. */
export const startSession = async (collection: AccountCollection, id: number): Promise<string> => {
  const sessions = `"${tableOf(collection)}_sessions"`
  const token = newToken()
  await query(`delete from ${sessions} where _parent_id = $1 and expires_at <= now()`, [id])
  await query(
    `insert into ${sessions} (_order, _parent_id, id, created_at, expires_at)
     values (1, $1, $2, now(), now() + make_interval(secs => $3))`,
    [id, fingerprint(token), SESSION_SECONDS],
  )
  return token
}

export const accountForToken = async (
  collection: AccountCollection,
  token: string,
): Promise<SessionUser | null> => {
  const [session] = await query<{ id: number }>(
    `select _parent_id as id from "${tableOf(collection)}_sessions" where id = $1 and expires_at > now()`,
    [fingerprint(token)],
  )
  if (!session) return null
  const account = await systemDb.findByID({ collection, id: session.id })
  return { ...account, collection } as SessionUser
}

export const endSession = async (collection: AccountCollection, token: string): Promise<void> => {
  await query(`delete from "${tableOf(collection)}_sessions" where id = $1`, [fingerprint(token)])
}

/** A one-hour reset token for the account, or null when there is no such email. */
export const startPasswordReset = async (
  collection: AccountCollection,
  email: string,
): Promise<{ token: string; email: string; name: string | null } | null> => {
  const token = newToken()
  const [account] = await query<{ email: string; name: string | null }>(
    `update "${tableOf(collection)}"
     set reset_password_token = $1, reset_password_expiration = now() + make_interval(secs => $2)
     where email = $3 returning email, name`,
    [fingerprint(token), RESET_SECONDS, email.trim().toLowerCase()],
  )
  return account ? { token, ...account } : null
}

/**
 * Uses up a reset token. Every existing session ends: someone resetting because
 * their account was taken over needs the other person out.
 */
export const finishPasswordReset = async (
  collection: AccountCollection,
  token: string,
  password: string,
): Promise<number | null> => {
  const table = tableOf(collection)
  const { hash, salt } = await hashPassword(password)
  return transaction(async () => {
    const [account] = await query<{ id: number }>(
      `update "${table}" set hash = $1, salt = $2, reset_password_token = null,
         reset_password_expiration = null, login_attempts = 0, lock_until = null, updated_at = now()
       where reset_password_token = $3 and reset_password_expiration > now() returning id`,
      [hash, salt, fingerprint(token)],
    )
    if (!account) return null
    await query(`delete from "${table}_sessions" where _parent_id = $1`, [account.id])
    return account.id
  })
}

/**
 * Keeps the recovery login in step with CRM_ADMIN_EMAIL and CRM_ADMIN_PASSWORD.
 *
 * Only an existing admin can add a teammate, so on a fresh database this is the
 * only way in. It also undoes a lost password, demotion or pause on that one
 * account at every start, which makes the environment the way back in.
 *
 * Does nothing when the variables are unset, and never throws: the public
 * website must start even if this cannot.
 */
export const ensureRecoveryAdmin = async (): Promise<void> => {
  const email = process.env.CRM_ADMIN_EMAIL?.trim().toLowerCase()
  // Deployment screens often leave a trailing space, which then never matches.
  const password = process.env.CRM_ADMIN_PASSWORD?.trim()
  if (!email || !password) {
    if (email || password) {
      console.warn('[crm] Set both CRM_ADMIN_EMAIL and CRM_ADMIN_PASSWORD, or neither.')
    }
    return
  }

  try {
    const {
      docs: [existing],
    } = await systemDb.find({ collection: 'crm-accounts', where: { email: { equals: email } } })

    if (!existing) {
      await systemDb.create({
        collection: 'crm-accounts',
        data: {
          email,
          password,
          name: process.env.CRM_ADMIN_NAME?.trim() || 'Administrator',
          role: 'admin',
          isEnvManaged: true,
        },
      })
      console.info('[crm] Recovery admin created from the environment.')
      return
    }

    const [stored] = await query<{ hash: string | null; salt: string | null }>(
      'select hash, salt from crm_accounts where id = $1',
      [existing.id],
    )
    await systemDb.update({
      collection: 'crm-accounts',
      id: existing.id,
      data: {
        role: 'admin',
        isPaused: false,
        isEnvManaged: true,
        ...((await passwordMatches(password, stored)) ? {} : { password }),
      },
    })
  } catch (err) {
    console.error(
      `[crm] Could not set up the recovery admin: ${err instanceof Error ? err.message : err}`,
    )
  }
}
