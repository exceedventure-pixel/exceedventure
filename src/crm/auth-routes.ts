import { checkPassword, endSession, finishPasswordReset, startPasswordReset } from '@/db/accounts'
import { getServerSideURL } from '@/utilities/getURL'
import { sendEmail } from './email'
import { sessionToken, signIn, signedOutCookie, type SessionCollection } from './session'

/**
 * Sign in, sign out and reset a password. Written once, used by both areas: the
 * route files under /crm/api and /portal/api only say which one they are.
 */

const read = async (req: Request): Promise<Record<string, string>> => {
  const body: unknown = await req.json().catch(() => null)
  return Object.fromEntries(
    Object.entries(body && typeof body === 'object' ? body : {}).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  )
}

const refuse = (message: string, status = 400) => Response.json({ message }, { status })

const signedIn = async (collection: SessionCollection, id: number) =>
  Response.json({ ok: true }, { headers: { 'Set-Cookie': await signIn(collection, id) } })

export const loginRoute = (collection: SessionCollection) => async (req: Request) => {
  const { email, password } = await read(req)
  if (!email?.trim() || !password) return refuse('Enter your email and password.')

  const id = await checkPassword(collection, email, password)
  // One message for a wrong password, an unknown email and a locked account:
  // anything more specific tells a stranger which emails exist.
  if (!id) return refuse('Those details were not accepted.', 401)
  return signedIn(collection, id)
}

/** Ends this area's session only. The other area stays signed in. */
export const logoutRoute = (collection: SessionCollection) => async () => {
  const token = await sessionToken(collection)
  if (token) await endSession(collection, token)
  return Response.json({ ok: true }, { headers: { 'Set-Cookie': signedOutCookie(collection) } })
}

/** Always the same answer, whether or not the email has an account. */
export const forgotPasswordRoute = (collection: SessionCollection) => async (req: Request) => {
  const { email } = await read(req)
  if (email?.trim()) {
    const reset = await startPasswordReset(collection, email).catch((err) => {
      console.error(`[crm] password reset: ${err instanceof Error ? err.message : err}`)
      return null
    })
    if (reset) {
      const area = collection === 'crm-accounts' ? 'crm' : 'portal'
      // Not awaited, so the reply takes as long for an unknown address.
      void sendEmail(reset.email, {
        type: 'passwordReset',
        name: reset.name ?? undefined,
        url: `${getServerSideURL()}/${area}/reset-password?token=${reset.token}`,
      })
    }
  }
  return Response.json({ ok: true })
}

/** Sets the new password and signs the person in. */
export const resetPasswordRoute = (collection: SessionCollection) => async (req: Request) => {
  const { token, password = '' } = await read(req)
  if (!token?.trim()) return refuse('Missing reset token.')
  if (password.length < 10) return refuse('Use at least 10 characters.')

  const id = await finishPasswordReset(collection, token.trim(), password)
  if (!id) return refuse('That link has expired or has already been used.')
  return signedIn(collection, id)
}
