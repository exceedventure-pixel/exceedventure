import { companyOf, staffOf } from '@/db/access'
import { Store } from '@/db/store'
import type { SessionUser } from '@/db/types'
import { currentAccount, type SessionCollection } from './session'

/**
 * Data access for the CRM and portal screens.
 *
 *     const { db, user } = await crmQuery()
 *     await db.find({ collection: 'invoices' })
 *
 * `db` belongs to the signed-in person: every read and write goes through the
 * rules in db/access, so a screen that forgets to filter still cannot show
 * another company's rows. Signed out, it is refused everything.
 */

export type CrmUser = SessionUser

/**
 * The area decides which cookie is read. `any` is for the few actions both
 * areas share (messages, the bell): staff first, which only matters to someone
 * signed in to both. Anything that edits an account names its area.
 */
export const crmQuery = async (area: SessionCollection | 'any' = 'crm-accounts') => {
  const user =
    area === 'any'
      ? ((await currentAccount('crm-accounts')) ?? (await currentAccount('client-accounts')))
      : await currentAccount(area)

  return { db: new Store(user), user }
}

/** The client portal's flavour. */
export const portalQuery = () => crmQuery('client-accounts')

/**
 * Turns a form's `area` field into a session. Safe to take from the browser: it
 * only chooses which cookie to read, and that cookie is checked on its own.
 */
export const areaFromForm = (value: unknown): SessionCollection =>
  value === 'staff' ? 'crm-accounts' : 'client-accounts'

/** True for a teammate who is not suspended. */
export const isStaffUser = (user: CrmUser | null): boolean => Boolean(staffOf(user))

/** Admins and managers see the whole business; a member sees their own patch. */
export const isWideStaffUser = (user: CrmUser | null): boolean =>
  isStaffUser(user) && (user?.role === 'admin' || user?.role === 'manager')

export const isAdminUser = (user: CrmUser | null): boolean =>
  isStaffUser(user) && user?.role === 'admin'

/** Which company a portal account belongs to. */
export const clientIdOf = companyOf
