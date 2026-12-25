import { afterAll, beforeEach, describe, expect, test } from 'vitest'

import {
  accountForToken,
  checkPassword,
  endSession,
  ensureRecoveryAdmin,
  finishPasswordReset,
  startPasswordReset,
  startSession,
} from '@/db/accounts'
import { closePool, query } from '@/db/pool'
import { systemDb } from '@/db/store'

const EMAIL = 'someone@example.com'
const PASSWORD = 'the-right-password'
let id: number

beforeEach(async () => {
  await query('delete from crm_accounts')
  const account = await systemDb.create({
    collection: 'crm-accounts',
    data: { email: EMAIL, password: PASSWORD, role: 'member' },
  })
  id = account.id
})
afterAll(closePool)

const check = (password: string, email = EMAIL) => checkPassword('crm-accounts', email, password)

describe('signing in', () => {
  test('accepts the right password, whatever case the email is typed in', async () => {
    expect(await check(PASSWORD, ' Someone@Example.com ')).toBe(id)
    expect(await check('wrong')).toBeNull()
    expect(await check(PASSWORD, 'other@example.com')).toBeNull()
  })

  test('a CRM login does not open the portal', async () => {
    expect(await checkPassword('client-accounts', EMAIL, PASSWORD)).toBeNull()
    const token = await startSession('crm-accounts', id)
    expect(await accountForToken('client-accounts', token)).toBeNull()
  })

  test('five wrong guesses lock the account for ten minutes', async () => {
    for (let i = 0; i < 5; i++) await check('wrong')
    expect(await check(PASSWORD)).toBeNull()
    await query("update crm_accounts set lock_until = now() - interval '1 second'")
    expect(await check(PASSWORD)).toBe(id)
  })

  test('sessions end on sign-out and when they expire', async () => {
    const [first, second] = [
      await startSession('crm-accounts', id),
      await startSession('crm-accounts', id),
    ]
    expect(await accountForToken('crm-accounts', first)).toMatchObject({ id, email: EMAIL })
    await endSession('crm-accounts', first)
    expect(await accountForToken('crm-accounts', first)).toBeNull()
    await query("update crm_accounts_sessions set expires_at = now() - interval '1 second'")
    expect(await accountForToken('crm-accounts', second)).toBeNull()
  })

  test('secrets are never stored or returned as they are', async () => {
    const token = await startSession('crm-accounts', id)
    const account = await accountForToken('crm-accounts', token)
    expect(JSON.stringify(account)).not.toMatch(/hash|salt|reset|password_/i)
    const stored = await query(
      'select a.*, s.id as session from crm_accounts a join crm_accounts_sessions s on s._parent_id = a.id',
    )
    expect(JSON.stringify(stored)).not.toContain(token)
    expect(JSON.stringify(stored)).not.toContain(PASSWORD)
  })
})

describe('resetting a password', () => {
  test('works once and signs everyone else out', async () => {
    const session = await startSession('crm-accounts', id)
    const reset = await startPasswordReset('crm-accounts', EMAIL)
    expect(await finishPasswordReset('crm-accounts', reset!.token, 'a-new-password')).toBe(id)
    expect(await accountForToken('crm-accounts', session)).toBeNull()
    expect(await check('a-new-password')).toBe(id)
    expect(await check(PASSWORD)).toBeNull()
    expect(await finishPasswordReset('crm-accounts', reset!.token, 'again-and-again')).toBeNull()
  })

  test('expires after an hour, and unknown emails get no token', async () => {
    const reset = await startPasswordReset('crm-accounts', EMAIL)
    await query("update crm_accounts set reset_password_expiration = now() - interval '1 second'")
    expect(await finishPasswordReset('crm-accounts', reset!.token, 'a-new-password')).toBeNull()
    expect(await startPasswordReset('crm-accounts', 'other@example.com')).toBeNull()
  })
})

test('the recovery admin is created, then put right again at every start', async () => {
  process.env.CRM_ADMIN_EMAIL = 'boss@example.com'
  process.env.CRM_ADMIN_PASSWORD = 'the-recovery-password'
  await ensureRecoveryAdmin()
  const boss = await check('the-recovery-password', 'boss@example.com')
  expect(boss).toBeTruthy()

  await systemDb.update({
    collection: 'crm-accounts',
    id: boss!,
    data: { role: 'member', isPaused: true, password: 'forgotten-password' },
  })
  await ensureRecoveryAdmin()
  expect(await check('the-recovery-password', 'boss@example.com')).toBe(boss)
  expect(await systemDb.findByID({ collection: 'crm-accounts', id: boss! })).toMatchObject({
    role: 'admin',
    isPaused: false,
  })
})
