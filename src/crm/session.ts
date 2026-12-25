import { cache } from 'react'
import { cookies } from 'next/headers'

import { SESSION_SECONDS, accountForToken, startSession } from '@/db/accounts'
import type { AccountCollection, SessionUser } from '@/db/types'

/**
 * The signed-in cookie for the CRM and the client portal.
 *
 * Each area has its own, so signing in or out of one never touches the other
 * and both can be open in one browser. The cookie holds a random token; what it
 * means is looked up in the database (see db/accounts).
 */

export type SessionCollection = AccountCollection

const COOKIES: Record<SessionCollection, string> = {
  'crm-accounts': 'ev-crm-token',
  'client-accounts': 'ev-portal-token',
}

const cookie = (collection: SessionCollection, value: string, maxAge: number): string =>
  [
    `${COOKIES[collection]}=${value}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    ...(process.env.NODE_ENV === 'production' ? ['Secure'] : []),
    `Max-Age=${maxAge}`,
  ].join('; ')

/** Signs an account in. Returns the `Set-Cookie` header to send back. */
export const signIn = async (collection: SessionCollection, id: number): Promise<string> =>
  cookie(collection, await startSession(collection, id), SESSION_SECONDS)

export const signedOutCookie = (collection: SessionCollection): string => cookie(collection, '', 0)

export const sessionToken = async (collection: SessionCollection): Promise<string | undefined> =>
  (await cookies()).get(COOKIES[collection])?.value || undefined

/**
 * Who is signed in to this area, or null. Looked up once per page, however many
 * parts of the page ask.
 */
export const currentAccount = cache(
  async (collection: SessionCollection): Promise<SessionUser | null> => {
    const token = await sessionToken(collection)
    return token ? accountForToken(collection, token) : null
  },
)
