import { createHash, pbkdf2, randomBytes, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(pbkdf2)

/** Unchanged from the hashes already in the database, so old passwords work. */
const hashWith = (password: string, salt: string) => derive(password, salt, 25000, 512, 'sha256')

export const hashPassword = async (password: string): Promise<{ hash: string; salt: string }> => {
  const salt = randomBytes(32).toString('hex')
  return { salt, hash: (await hashWith(password, salt)).toString('hex') }
}

/**
 * With nothing to compare against (no such account, or a Google-only one) it
 * still does the work, so the response time does not reveal which emails exist.
 */
export const passwordMatches = async (
  password: string,
  stored: { hash: string | null; salt: string | null } | undefined,
): Promise<boolean> => {
  const actual = await hashWith(password, stored?.salt ?? 'no-account')
  if (!stored?.hash || !stored.salt) return false
  const expected = Buffer.from(stored.hash, 'hex')
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

/** A secret for a cookie or link. Only its fingerprint is kept in the database. */
export const newToken = (): string => randomBytes(32).toString('base64url')

export const fingerprint = (token: string): string =>
  createHash('sha256').update(token).digest('hex')
