import type { SessionUser, Where } from './types'

/**
 * Who may read and write what, in the CRM and the client portal.
 *
 * Two separate account tables, deliberately:
 *
 *   crm-accounts    → your team, at /crm
 *   client-accounts → clients, at /portal
 *
 * A client cannot be turned into staff by flipping a field, because there is no
 * field to flip.
 *
 * A rule answers `true` (everything), `false` (refused) or a *filter*. Filters
 * are merged into the SQL, so a screen that forgets to filter still cannot show
 * another company's rows.
 */

/** Looks up what a member is assigned to. Memoised by the store. */
export type Assignments = { clients: () => Promise<number[]>; projects: () => Promise<number[]> }

export type Rule = (
  user: SessionUser | null,
  assigned: Assignments,
) => boolean | Where | Promise<boolean | Where>

/**
 * Staff, but only while active. A paused teammate keeps a valid cookie until it
 * expires, so the pause has to bite here rather than only in the interface.
 */
export const staffOf = (user: SessionUser | null): SessionUser | null =>
  user?.collection === 'crm-accounts' && !user.isPaused ? user : null

/** A portal login, but only once the team has approved it. */
const clientOf = (user: SessionUser | null): SessionUser | null =>
  user?.collection === 'client-accounts' && user.approvalStatus === 'active' ? user : null

/** Signed in to the portal at all, approved or not: enough to see yourself. */
const anyClientOf = (user: SessionUser | null): SessionUser | null =>
  user?.collection === 'client-accounts' ? user : null

export const companyOf = (user: SessionUser | null): number | null => {
  const client = user?.client
  if (!client) return null
  return typeof client === 'object' ? client.id : client
}

/** Admins and managers see the whole business; a member sees assigned work. */
const isWide = (staff: SessionUser): boolean => staff.role === 'admin' || staff.role === 'manager'

/**
 * "You may look, but nothing here is yours." Different from `false`, which is an
 * error: a member with no clients yet should see empty tables. Ids start at 1.
 */
const NOTHING: Where = { id: { equals: 0 } }

export const nobody: Rule = () => false

export const staff: Rule = (user) => Boolean(staffOf(user))

export const staffAdmin: Rule = (user) => staffOf(user)?.role === 'admin'

export const manager: Rule = (user) => {
  const account = staffOf(user)
  return Boolean(account && isWide(account))
}

export const staffOrActiveClient: Rule = (user) => Boolean(staffOf(user) || clientOf(user))

/** Rows belonging to the client's own company, narrowed for a member too. */
export const ownPatch =
  (field = 'client', assigneeField?: string): Rule =>
  async (user, assigned) => {
    const account = staffOf(user)
    if (account) {
      if (isWide(account)) return true
      const clients = await assigned.clients()
      const or: Where[] = []
      if (clients.length > 0) or.push({ [field]: { in: clients } })
      if (assigneeField) or.push({ [assigneeField]: { contains: account.id } })
      return or.length > 0 ? { or } : NOTHING
    }

    const portal = clientOf(user)
    if (!portal) return false
    const company = companyOf(portal)
    return company ? { [field]: { equals: company } } : NOTHING
  }

/** Tasks follow project assignment. Clients never see the task breakdown. */
export const ownTasks: Rule = async (user, assigned) => {
  const account = staffOf(user)
  if (!account) return false
  if (isWide(account)) return true
  const projects = await assigned.projects()
  return projects.length > 0 ? { project: { in: projects } } : NOTHING
}

/** A client may withdraw a request only while it is still undecided. */
export const withdrawable: Rule = (user) => {
  if (staffOf(user)) return true
  const company = companyOf(clientOf(user))
  if (!company) return false
  return { and: [{ client: { equals: company } }, { status: { in: ['new', 'review'] } }] }
}

export const staffAdminOrSelf: Rule = (user) => {
  const account = staffOf(user)
  if (!account) return false
  return account.role === 'admin' ? true : { id: { equals: account.id } }
}

export const staffOrSelf: Rule = (user) => {
  if (staffOf(user)) return true
  const account = anyClientOf(user)
  return account ? { id: { equals: account.id } } : false
}

/** You read and clear your own notifications, whichever side you are on. */
export const ownNotifications: Rule = (user) => {
  const account = staffOf(user)
  if (account) return { staffRecipient: { equals: account.id } }
  const portal = anyClientOf(user)
  return portal ? { clientRecipient: { equals: portal.id } } : false
}
