import { randomInt } from 'node:crypto'

import {
  companyOf,
  manager,
  nobody,
  ownNotifications,
  ownPatch,
  ownTasks,
  staff,
  staffAdmin,
  staffAdminOrSelf,
  staffOf,
  staffOrActiveClient,
  staffOrSelf,
  withdrawable,
  type Rule,
} from './access'
import type { AccountCollection, CollectionName, InvoiceLine, SessionUser } from './types'

/**
 * Every table the app uses: its columns, who may touch it, and the rules that
 * run on save. The SQL that creates them is in /db/migrations.
 */

type Kind = 'text' | 'email' | 'choice' | 'number' | 'bool' | 'date' | 'json'

export type Field =
  | { kind: Kind; column: string; required?: boolean; min?: number; max?: number }
  | { kind: 'ref'; column: string; to: CollectionName; required?: boolean }
  /** People on a record, in `<table>_rels`. */
  | { kind: 'people' }
  /** Invoice rows, in `invoices_line_items`. */
  | { kind: 'lines' }

export type Data = Record<string, unknown>

export type Table = {
  table: string
  fields: Record<string, Field>
  access: { read: Rule; create: Rule; update: Rule; delete: Rule }
  /** Fields a client never receives, whatever page asked for the record. */
  hiddenFromClients?: string[]
  /**
   * The only fields this account may send, or null for all of them. Anything
   * else is dropped, so a crafted form cannot set its own status or company.
   */
  writable: (user: SessionUser | null, op: 'create' | 'update') => string[] | null
  /** Final say on what is saved. `data` includes the existing row on update. */
  beforeSave?: (data: Data, op: 'create' | 'update', user: SessionUser | null) => Data
}

const snake = (name: string) => name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)

type Spec =
  Kind | `${Kind}!` | `>${CollectionName}` | `>${CollectionName}!` | 'people' | 'lines' | Field

/** `name: 'text!'` is a required text column; `client: '>clients'` a relation. */
const fields = (specs: Record<string, Spec>): Record<string, Field> =>
  Object.fromEntries(
    Object.entries(specs).map(([name, spec]): [string, Field] => {
      if (typeof spec === 'object') return [name, spec]
      if (spec === 'people' || spec === 'lines') return [name, { kind: spec }]
      const required = spec.endsWith('!')
      const type = required ? spec.slice(0, -1) : spec
      return type.startsWith('>')
        ? [
            name,
            {
              kind: 'ref',
              column: `${snake(name)}_id`,
              to: type.slice(1) as CollectionName,
              required,
            },
          ]
        : [name, { kind: type as Kind, column: snake(name), required }]
    }),
  )

const staffOnly: Table['writable'] = (user) => (staffOf(user) ? null : [])
const staffElse =
  (create: string[], update: string[] = []): Table['writable'] =>
  (user, op) =>
    staffOf(user) ? null : op === 'create' ? create : update

const withCode = (prefix: string) => (data: Data, op: 'create' | 'update') => {
  if (op !== 'create' || data.code) return data
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no I, O, 0 or 1
  const suffix = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('')
  return { ...data, code: `${prefix}-${suffix}` }
}

/** Totals are always worked out here; whatever the form sent is discarded. */
const withTotals = (data: Data): Data => {
  const lines = Array.isArray(data.lineItems) ? (data.lineItems as InvoiceLine[]) : []
  const subtotal = lines.reduce(
    (sum, l) => sum + Math.round(Number(l.quantity ?? 0) * Number(l.unitAmount ?? 0)),
    0,
  )
  const tax = Math.round((subtotal * Number(data.taxRate ?? 0)) / 100)
  return { ...data, subtotal, tax, total: subtotal + tax }
}

const PROFILE = ['name', 'jobTitle', 'phone', 'password']

export const TABLES: Record<CollectionName, Table> = {
  'crm-accounts': {
    table: 'crm_accounts',
    fields: fields({
      email: 'email!',
      name: 'text',
      role: 'choice!',
      isEnvManaged: 'bool',
      isPaused: 'bool',
      jobTitle: 'text',
      phone: 'text',
      provider: 'choice',
      providerAccountId: 'text',
    }),
    access: { read: staff, create: staffAdmin, update: staffAdminOrSelf, delete: staffAdmin },
    // Anyone may edit their own profile; role and pause stay with admins.
    writable: (user) => (staffOf(user)?.role === 'admin' ? null : PROFILE),
  },
  'client-accounts': {
    table: 'client_accounts',
    fields: fields({
      email: 'email!',
      name: 'text',
      client: '>clients!',
      approvalStatus: 'choice!',
      jobTitle: 'text',
      organization: 'text',
      phone: 'text',
      whatsapp: 'text',
      address: 'text',
      bio: 'text',
      deletionRequested: 'bool',
      deletionRequestedAt: 'date',
      deletionReason: 'text',
      provider: 'choice',
      providerAccountId: 'text',
    }),
    access: { read: staffOrSelf, create: staff, update: staffOrSelf, delete: staff },
    writable: staffElse(
      [],
      [
        ...PROFILE,
        'organization',
        'whatsapp',
        'address',
        'bio',
        'deletionRequested',
        'deletionRequestedAt',
        'deletionReason',
      ],
    ),
  },
  clients: {
    table: 'clients',
    fields: fields({
      name: 'text!',
      code: 'text',
      status: 'choice',
      assignedTo: 'people',
      website: 'text',
      email: 'email',
      phone: 'text',
      whatsapp: 'text',
      address: 'text',
      notes: 'text',
    }),
    access: { read: ownPatch('id'), create: staff, update: staff, delete: staff },
    hiddenFromClients: ['notes'],
    writable: staffOnly,
    beforeSave: withCode('CLT'),
  },
  contacts: {
    table: 'contacts',
    fields: fields({
      name: 'text!',
      client: '>clients!',
      email: 'email',
      phone: 'text',
      jobTitle: 'text',
      isPrimary: 'bool',
      notes: 'text',
    }),
    access: { read: ownPatch(), create: staff, update: staff, delete: staff },
    writable: staffOnly,
  },
  projects: {
    table: 'projects',
    fields: fields({
      name: 'text!',
      code: 'text',
      client: '>clients!',
      status: 'choice',
      assignedTo: 'people',
      startDate: 'date',
      dueDate: 'date',
      value: 'number',
      summary: 'text',
      scopeOfWork: 'text',
      internalNotes: 'text',
    }),
    access: {
      read: ownPatch('client', 'assignedTo'),
      create: staff,
      update: staff,
      delete: staff,
    },
    hiddenFromClients: ['value', 'internalNotes'],
    writable: staffOnly,
    beforeSave: withCode('PRJ'),
  },
  invoices: {
    table: 'invoices',
    fields: fields({
      number: 'text!',
      client: '>clients!',
      project: '>projects',
      status: 'choice',
      issueDate: 'date',
      dueDate: 'date',
      currency: 'text',
      lineItems: 'lines',
      taxRate: 'number',
      subtotal: 'number',
      tax: 'number',
      total: 'number',
      notes: 'text',
    }),
    access: { read: ownPatch(), create: staff, update: staff, delete: staff },
    writable: staffOnly,
    beforeSave: withTotals,
  },
  payments: {
    table: 'payments',
    fields: fields({
      reference: 'text',
      invoice: '>invoices!',
      client: '>clients!',
      amount: 'number!',
      paidAt: 'date',
      method: 'choice',
      notes: 'text',
    }),
    access: { read: ownPatch(), create: staff, update: staff, delete: staff },
    writable: staffOnly,
  },
  tasks: {
    table: 'tasks',
    fields: fields({
      title: 'text!',
      project: '>projects!',
      status: 'choice',
      priority: 'choice',
      assignee: '>crm-accounts',
      dueDate: 'date',
      notes: 'text',
      progress: { kind: 'number', column: 'progress', min: 0, max: 100 },
    }),
    access: { read: ownTasks, create: staff, update: ownTasks, delete: staff },
    writable: staffOnly,
  },
  'project-requests': {
    table: 'project_requests',
    fields: fields({
      title: 'text!',
      client: '>clients!',
      details: 'text',
      status: 'choice',
      project: '>projects',
    }),
    access: {
      read: ownPatch(),
      create: staffOrActiveClient,
      update: staff,
      delete: withdrawable,
    },
    writable: staffElse(['title', 'details']),
    // Whose request it is comes from the session, never from the form.
    beforeSave: (data, op, user) =>
      op === 'create' && user?.collection === 'client-accounts'
        ? { ...data, client: companyOf(user) }
        : data,
  },
  conversations: {
    table: 'conversations',
    fields: fields({
      subject: 'text!',
      client: '>clients',
      contactName: 'text',
      contactEmail: 'email',
      mailbox: 'choice',
      folder: 'choice!',
      unread: 'bool',
      lastMessageAt: 'date',
      lastMessagePreview: 'text',
    }),
    access: { read: ownPatch(), create: staff, update: staff, delete: staff },
    writable: staffOnly,
  },
  messages: {
    table: 'messages',
    fields: fields({
      conversation: '>conversations',
      client: '>clients',
      project: '>projects',
      body: 'text!',
      authorType: 'choice!',
      authorName: 'text',
      direction: 'choice',
      fromEmail: 'text',
      toEmail: 'text',
      externalId: 'text',
      readByStaff: 'bool',
    }),
    access: { read: ownPatch(), create: staffOrActiveClient, update: staff, delete: staff },
    writable: staffElse(['conversation', 'body', 'authorName']),
    // A client can only ever write as themselves, about their own company.
    beforeSave: (data, op, user) =>
      op === 'create' && user?.collection === 'client-accounts'
        ? { ...data, client: companyOf(user), authorType: 'client', direction: 'inbound' }
        : data,
  },
  resources: {
    table: 'resources',
    fields: fields({
      label: 'text!',
      client: '>clients!',
      project: '>projects',
      kind: 'choice',
      section: 'text',
      caption: 'text',
      url: 'text',
      order: 'number',
      notes: 'text',
    }),
    access: { read: ownPatch(), create: staff, update: staff, delete: staff },
    writable: staffOnly,
  },
  notifications: {
    table: 'notifications',
    fields: fields({
      recipientType: 'choice!',
      staffRecipient: '>crm-accounts',
      clientRecipient: '>client-accounts',
      type: 'choice!',
      title: 'text!',
      message: 'text',
      link: 'text',
      read: 'bool',
      meta: 'json',
    }),
    access: {
      read: ownNotifications,
      create: staff,
      update: ownNotifications,
      delete: ownNotifications,
    },
    writable: staffElse([], ['read']),
  },
  enquiries: {
    table: 'enquiries',
    fields: fields({
      kind: 'choice!',
      status: 'choice!',
      name: 'text',
      email: 'email',
      phone: 'text',
      company: 'text',
      subject: 'text',
      message: 'text',
      details: 'json',
      source: 'text',
      assignedTo: '>crm-accounts',
      client: '>clients',
      internalNotes: 'text',
      respondedAt: 'date',
    }),
    // Created only by the contact form's route, which writes as the system.
    access: { read: staff, create: nobody, update: staff, delete: manager },
    writable: staffOnly,
  },
  testimonials: {
    table: 'testimonials',
    fields: fields({
      quote: 'text!',
      name: 'text!',
      role: 'text',
      rating: { kind: 'number', column: 'rating', required: true, min: 1, max: 5 },
      published: 'bool',
      sortOrder: 'number',
    }),
    access: { read: manager, create: manager, update: manager, delete: manager },
    writable: staffOnly,
  },
}

export const isAccountCollection = (name: CollectionName): name is AccountCollection =>
  name === 'crm-accounts' || name === 'client-accounts'
