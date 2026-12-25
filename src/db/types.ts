/**
 * The shape of every CRM and portal record.
 *
 * A relation is `number | Record`: the id on its own, or the whole record when
 * the query asked for `depth: 1`. `relId` and `relName` in crm/parse unwrap
 * either. Money is in minor units (12345 is £123.45); dates are ISO strings.
 */

type Base = { id: number; createdAt: string; updatedAt: string }

export interface CrmAccount extends Base {
  email: string
  name?: string | null
  role: 'admin' | 'manager' | 'member'
  /** Provisioned from CRM_ADMIN_EMAIL; its password lives in the environment. */
  isEnvManaged?: boolean | null
  /** Suspended. Enforced in access.ts, not just hidden in the interface. */
  isPaused?: boolean | null
  jobTitle?: string | null
  phone?: string | null
  provider?: ('password' | 'google') | null
  /** Google's id for the person, so a login is not re-matched by email. */
  providerAccountId?: string | null
}

export interface ClientAccount extends Base {
  email: string
  name?: string | null
  /** The company this login belongs to. Decides everything it can see. */
  client: number | Client
  approvalStatus: 'pending' | 'active' | 'paused' | 'rejected'
  jobTitle?: string | null
  organization?: string | null
  phone?: string | null
  whatsapp?: string | null
  address?: string | null
  bio?: string | null
  deletionRequested?: boolean | null
  deletionRequestedAt?: string | null
  deletionReason?: string | null
  provider?: ('password' | 'google') | null
  providerAccountId?: string | null
}

export interface Client extends Base {
  name: string
  /** Generated on create, e.g. CLT-7K2MPQ. */
  code?: string | null
  status?: ('lead' | 'proposal' | 'active' | 'onHold' | 'former') | null
  /** A member sees every project of a client they are on. */
  assignedTo?: (number | CrmAccount)[] | null
  website?: string | null
  email?: string | null
  phone?: string | null
  whatsapp?: string | null
  address?: string | null
  /** Team only. */
  notes?: string | null
}

export interface Contact extends Base {
  name: string
  client: number | Client
  email?: string | null
  phone?: string | null
  jobTitle?: string | null
  isPrimary?: boolean | null
  notes?: string | null
}

export interface Project extends Base {
  name: string
  /** Generated on create, e.g. PRJ-7K2MPQ. */
  code?: string | null
  client: number | Client
  status?:
    | (
        | 'pendingApproval'
        | 'notStarted'
        | 'planning'
        | 'inProgress'
        | 'review'
        | 'completed'
        | 'onHold'
        | 'cancelled'
      )
    | null
  assignedTo?: (number | CrmAccount)[] | null
  startDate?: string | null
  dueDate?: string | null
  /** Minor units. Team only. */
  value?: number | null
  summary?: string | null
  /** Shown to the client. */
  scopeOfWork?: string | null
  /** Team only. */
  internalNotes?: string | null
}

export interface InvoiceLine {
  id?: string | null
  description: string
  quantity: number
  unitAmount: number
}

export interface Invoice extends Base {
  number: string
  client: number | Client
  project?: (number | null) | Project
  status?: ('draft' | 'sent' | 'paid' | 'overdue' | 'void') | null
  issueDate?: string | null
  dueDate?: string | null
  currency?: string | null
  lineItems?: InvoiceLine[] | null
  /** Percent, e.g. 20. */
  taxRate?: number | null
  /** Subtotal, tax and total are worked out on save; sent values are ignored. */
  subtotal?: number | null
  tax?: number | null
  total?: number | null
  notes?: string | null
}

export interface Payment extends Base {
  reference?: string | null
  invoice: number | Invoice
  /** Copied from the invoice so portal access can be filtered without a join. */
  client: number | Client
  amount: number
  paidAt?: string | null
  method?: ('bankTransfer' | 'card' | 'cash' | 'other') | null
  notes?: string | null
}

export interface Task extends Base {
  title: string
  project: number | Project
  status?: ('todo' | 'inProgress' | 'blocked' | 'done') | null
  priority?: ('low' | 'normal' | 'high') | null
  assignee?: (number | null) | CrmAccount
  dueDate?: string | null
  notes?: string | null
  progress?: number | null
}

export interface ProjectRequest extends Base {
  title: string
  client: number | Client
  details?: string | null
  status?: ('new' | 'review' | 'accepted' | 'declined') | null
  project?: (number | null) | Project
}

export interface Conversation extends Base {
  subject: string
  /** Empty for mail from someone without a portal account. */
  client?: (number | null) | Client
  contactName?: string | null
  contactEmail?: string | null
  mailbox?: ('support' | 'sales' | 'info' | 'billing' | 'contact' | 'other') | null
  folder: 'inbox' | 'archived' | 'trash'
  /** Unread by the team. */
  unread?: boolean | null
  lastMessageAt?: string | null
  lastMessagePreview?: string | null
}

export interface Message extends Base {
  conversation?: (number | null) | Conversation
  client?: (number | null) | Client
  project?: (number | null) | Project
  body: string
  authorType: 'staff' | 'client'
  authorName?: string | null
  direction?: ('inbound' | 'outbound') | null
  fromEmail?: string | null
  toEmail?: string | null
  /** The mail provider's id, so a repeated delivery is ignored. */
  externalId?: string | null
  readByStaff?: boolean | null
}

export interface Resource extends Base {
  label: string
  client: number | Client
  project?: (number | null) | Project
  kind?: ('link' | 'file' | 'screen' | 'doc' | 'drive' | 'custom') | null
  section?: string | null
  caption?: string | null
  url?: string | null
  order?: number | null
  notes?: string | null
}

export type NotificationType =
  | 'general'
  | 'projectRequested'
  | 'projectApproved'
  | 'projectDeclined'
  | 'projectCreated'
  | 'projectStatusChanged'
  | 'taskAdded'
  | 'taskUpdated'
  | 'invoiceIssued'
  | 'invoiceUpdated'
  | 'paymentRecorded'
  | 'accessRequested'
  | 'accessApproved'
  | 'accessRejected'
  | 'deletionRequested'
  | 'messageReceived'
  | 'resourceShared'

export interface Notification extends Base {
  recipientType: 'staff' | 'client'
  staffRecipient?: (number | null) | CrmAccount
  clientRecipient?: (number | null) | ClientAccount
  type: NotificationType
  title: string
  message?: string | null
  /** In-app path the bell sends you to. */
  link?: string | null
  read?: boolean | null
  meta?: Record<string, unknown> | null
}

export interface Enquiry extends Base {
  kind: 'contact' | 'message' | 'pricing' | 'quote' | 'callback' | 'other'
  status: 'new' | 'inProgress' | 'responded' | 'won' | 'closed' | 'spam'
  name?: string | null
  email?: string | null
  phone?: string | null
  company?: string | null
  subject?: string | null
  message?: string | null
  /** Anything a form collects beyond the fields above. */
  details?: Record<string, unknown> | null
  source?: string | null
  assignedTo?: (number | null) | CrmAccount
  /** Set when an enquiry is turned into a client. */
  client?: (number | null) | Client
  internalNotes?: string | null
  respondedAt?: string | null
}

/** A client review on the home page. */
export interface Testimonial extends Base {
  quote: string
  name: string
  role?: string | null
  rating: number
  published?: boolean | null
  sortOrder?: number | null
}

export interface Records {
  'crm-accounts': CrmAccount
  'client-accounts': ClientAccount
  clients: Client
  contacts: Contact
  projects: Project
  invoices: Invoice
  payments: Payment
  tasks: Task
  'project-requests': ProjectRequest
  conversations: Conversation
  messages: Message
  resources: Resource
  notifications: Notification
  enquiries: Enquiry
  testimonials: Testimonial
}

export type CollectionName = keyof Records

/** The two kinds of login. Separate tables, so one can never become the other. */
export type AccountCollection = 'crm-accounts' | 'client-accounts'

type Condition = {
  equals?: unknown
  not_equals?: unknown
  in?: readonly unknown[]
  not_in?: readonly unknown[]
  /** Every word appears somewhere in the text, any case. */
  like?: string
  /** For lists of people: this person is on it. */
  contains?: unknown
}

export type Where = {
  and?: Where[]
  or?: Where[]
  [field: string]: Condition | Where[] | undefined
}

/** The signed-in account, as access rules and screens see it. */
export type SessionUser = {
  id: number
  email: string
  name?: string | null
  collection: AccountCollection
  role?: 'admin' | 'manager' | 'member'
  isPaused?: boolean | null
  approvalStatus?: string
  client?: number | { id: number }
}
