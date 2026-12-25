import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { closePool, query } from '@/db/pool'
import { Store, systemDb } from '@/db/store'
import type { CollectionName, SessionUser } from '@/db/types'

/** Two companies with one of everything each, and one login of every kind. */
type Company = Record<'client' | 'project' | 'invoice' | 'request' | 'task', number>
let a: Company
let b: Company
const as: Record<string, Store> = {}

const company = async (name: string): Promise<Company> => {
  const make = async (collection: CollectionName, data: Record<string, unknown>) =>
    (await systemDb.create({ collection, data })).id
  const client = await make('clients', { name, notes: 'private' })
  const project = await make('projects', {
    name: `${name} site`,
    client,
    internalNotes: 'private',
    value: 5,
  })
  const invoice = await make('invoices', { number: `INV-${name}`, client, project, lineItems: [] })
  await make('payments', { invoice, client, amount: 100 })
  const conversation = await make('conversations', { subject: 'Hi', client })
  await make('messages', { conversation, client, body: 'Hello' })
  await make('resources', { label: 'Drive', client })
  await make('contacts', { name: 'Someone', client })
  return {
    client,
    project,
    invoice,
    request: await make('project-requests', { title: 'More', client }),
    task: await make('tasks', { title: 'Do it', project }),
  }
}

const login = async (
  key: string,
  collection: 'crm-accounts' | 'client-accounts',
  data: Record<string, unknown>,
) => {
  const account = await systemDb.create({
    collection,
    data: { email: `${key}@example.com`, password: 'a-long-password', ...data },
  })
  as[key] = new Store({ ...account, collection } as SessionUser)
  return account.id
}

beforeAll(async () => {
  a = await company('A')
  b = await company('B')
  await login('admin', 'crm-accounts', { role: 'admin' })
  await login('manager', 'crm-accounts', { role: 'manager' })
  const member = await login('member', 'crm-accounts', { role: 'member' })
  await login('idle', 'crm-accounts', { role: 'member' })
  await login('paused', 'crm-accounts', { role: 'admin', isPaused: true })
  await login('clientA', 'client-accounts', { client: a.client, approvalStatus: 'active' })
  await login('clientB', 'client-accounts', { client: b.client, approvalStatus: 'active' })
  await login('pending', 'client-accounts', { client: a.client, approvalStatus: 'pending' })
  as.nobody = new Store(null)
  await systemDb.update({ collection: 'clients', id: a.client, data: { assignedTo: [member] } })
  await systemDb.update({ collection: 'projects', id: a.project, data: { assignedTo: [member] } })
})
afterAll(closePool)

const COMPANY_TABLES = [
  'projects',
  'invoices',
  'payments',
  'conversations',
  'messages',
  'resources',
  'contacts',
  'project-requests',
] as const

describe('clients in the portal', () => {
  test.each(COMPANY_TABLES)('see only their own %s', async (collection) => {
    const { docs } = await as.clientA!.find({ collection })
    expect(docs).toHaveLength(1)
    expect((docs[0] as { client: unknown }).client).toBe(a.client)
  })

  test('asking for another company still returns nothing', async () => {
    const { docs } = await as.clientA!.find({
      collection: 'invoices',
      where: { or: [{ client: { equals: b.client } }, { id: { equals: b.invoice } }] },
    })
    expect(docs).toEqual([])
    await expect(as.clientA!.findByID({ collection: 'projects', id: b.project })).rejects.toThrow()
  })

  test('never receive internal fields', async () => {
    const project = await as.clientA!.findByID({ collection: 'projects', id: a.project, depth: 1 })
    expect(project).not.toHaveProperty('internalNotes')
    expect(project).not.toHaveProperty('value')
    expect(project.client).not.toHaveProperty('notes')
  })

  test('cannot see tasks, enquiries or other logins', async () => {
    await expect(as.clientA!.find({ collection: 'tasks' })).rejects.toThrow()
    await expect(as.clientA!.find({ collection: 'enquiries' })).rejects.toThrow()
    await expect(as.clientA!.find({ collection: 'crm-accounts' })).rejects.toThrow()
    const { docs } = await as.clientA!.find({ collection: 'client-accounts' })
    expect(docs.map((d) => d.email)).toEqual(['clienta@example.com'])
  })

  test('a request is always filed under their own company', async () => {
    const saved = await as.clientA!.create({
      collection: 'project-requests',
      data: { title: 'Sneaky', client: b.client, status: 'accepted' },
    })
    expect(saved).toMatchObject({ client: a.client, status: 'new' })
    await as.clientA!.delete({ collection: 'project-requests', id: saved.id })
  })

  test('cannot approve themselves, switch company or edit an invoice', async () => {
    const me = as.pending!.user!
    const saved = await as.pending!.update({
      collection: 'client-accounts',
      id: me.id,
      data: { approvalStatus: 'active', client: b.client, name: 'New name' },
    })
    expect(saved).toMatchObject({ approvalStatus: 'pending', client: a.client, name: 'New name' })
    await expect(
      as.clientA!.update({ collection: 'invoices', id: a.invoice, data: { status: 'paid' } }),
    ).rejects.toThrow('not allowed')
  })

  test('see nothing until approved', async () => {
    for (const collection of COMPANY_TABLES) {
      await expect(as.pending!.find({ collection })).rejects.toThrow('not allowed')
    }
  })
})

describe('the team', () => {
  test('admins and managers see every company', async () => {
    for (const who of ['admin', 'manager']) {
      expect((await as[who]!.find({ collection: 'invoices' })).totalDocs).toBe(2)
    }
  })

  test('members see only what they are assigned to', async () => {
    const seen = async (who: string, collection: CollectionName) =>
      (await as[who]!.find({ collection })).docs.map((d) => d.id)
    expect(await seen('member', 'clients')).toEqual([a.client])
    expect(await seen('member', 'projects')).toEqual([a.project])
    expect(await seen('member', 'tasks')).toEqual([a.task])
    expect(await seen('idle', 'clients')).toEqual([])
    expect(await seen('idle', 'tasks')).toEqual([])
  })

  test('members cannot promote themselves, add people or edit the website', async () => {
    const me = as.member!.user!
    const saved = await as.member!.update({
      collection: 'crm-accounts',
      id: me.id,
      data: { role: 'admin', name: 'Me' },
    })
    expect(saved).toMatchObject({ role: 'member', name: 'Me' })
    await expect(
      as.member!.create({ collection: 'crm-accounts', data: { email: 'x@example.com' } }),
    ).rejects.toThrow('not allowed')
    await expect(as.member!.find({ collection: 'testimonials' })).rejects.toThrow('not allowed')
  })

  test('a paused teammate and a visitor are refused everything', async () => {
    for (const who of ['paused', 'nobody']) {
      await expect(as[who]!.find({ collection: 'clients' })).rejects.toThrow('not allowed')
      await expect(as[who]!.create({ collection: 'clients', data: { name: 'X' } })).rejects.toThrow(
        'not allowed',
      )
    }
  })
})

describe('saving', () => {
  test('invoice totals come from the lines, not the form', async () => {
    const saved = await as.admin!.update({
      collection: 'invoices',
      id: a.invoice,
      data: {
        total: 1,
        taxRate: 20,
        lineItems: [
          { description: 'Design', quantity: 2, unitAmount: 5000 },
          { description: 'Hosting', quantity: 1, unitAmount: 1000 },
        ],
      },
    })
    expect(saved).toMatchObject({ subtotal: 11000, tax: 2200, total: 13200 })
    expect(saved.lineItems).toHaveLength(2)
  })

  test('sums cover only what the person may see', async () => {
    const total = (who: string) => as[who]!.sum({ collection: 'payments', field: 'amount' })
    expect(await total('admin')).toBe(200)
    expect(await total('clientA')).toBe(100)
    await expect(total('pending')).rejects.toThrow('not allowed')
  })

  test('new clients get a code; mistakes get a readable message', async () => {
    const client = await as.admin!.create({ collection: 'clients', data: { name: 'C' } })
    expect(client.code).toMatch(/^CLT-[A-Z2-9]{6}$/)
    await as.admin!.delete({ collection: 'clients', id: client.id })

    await expect(as.admin!.create({ collection: 'clients', data: {} })).rejects.toThrow(
      'Name is required.',
    )
    await expect(
      as.admin!.create({ collection: 'clients', data: { name: 'C', email: 'nope' } }),
    ).rejects.toThrow('Email is not valid.')
    await expect(
      as.admin!.create({ collection: 'invoices', data: { number: 'INV-A', client: a.client } }),
    ).rejects.toThrow('already in use')
  })

  test('a transaction that fails part way changes nothing', async () => {
    await expect(
      as.admin!.transaction(async () => {
        await as.admin!.delete({ collection: 'payments', where: { client: { equals: a.client } } })
        // Refused: its project, invoice and login still point at it.
        await as.admin!.delete({ collection: 'clients', id: a.client })
      }),
    ).rejects.toThrow('still used by')
    expect((await as.clientA!.find({ collection: 'payments' })).totalDocs).toBe(1)
  })

  test('an update or delete without a target is an error, not "everything"', async () => {
    await expect(as.admin!.delete({ collection: 'clients', where: {} })).rejects.toThrow()
    await expect(
      as.admin!.delete({ collection: 'clients', where: { id: undefined } }),
    ).rejects.toThrow()
    const [row] = await query<{ n: number }>('select count(*)::int as n from clients')
    expect(row!.n).toBe(2)
  })

  test('search treats % and quotes as plain text', async () => {
    const find = async (like: string) =>
      (await as.admin!.find({ collection: 'clients', where: { name: { like } } })).totalDocs
    expect(await find('%')).toBe(0)
    expect(await find("' or 1=1 --")).toBe(0)
    expect(await find('a')).toBe(1)
  })
})
