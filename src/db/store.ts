import { randomUUID } from 'node:crypto'

import { type Assignments } from './access'
import { hashPassword } from './passwords'
import { query, transaction } from './pool'
import { TABLES, isAccountCollection, type Data, type Field, type Table } from './schema'
import type { CollectionName, InvoiceLine, Records, SessionUser, Where } from './types'

/**
 * Reading and writing CRM records.
 *
 *   const { db } = await crmQuery()                    // as the signed-in person
 *   await db.find({ collection: 'invoices', … })
 *
 *   await systemDb.create({ collection: 'enquiries', … })   // as the app itself
 *
 * A `Store` made for a person applies the rules in access.ts to every call. A
 * store for nobody is refused everything, so forgetting to sign someone in fails
 * closed. `systemDb` skips the rules; it has its own name so that is visible
 * wherever it is used.
 */

/** Something the person can act on. The message is shown to them. */
export class StoreError extends Error {}

const forbidden = () => new StoreError('You are not allowed to do that.')
const notFound = () => new StoreError('That record could not be found.')

type Id = string | number

export type Page<T> = {
  docs: T[]
  totalDocs: number
  page: number
  totalPages: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

type FindArgs<C extends CollectionName> = {
  collection: C
  where?: Where
  /** Omit for every match. */
  limit?: number
  page?: number
  /** A field, or `-field` for newest/largest first. */
  sort?: string | string[]
  /** 1 swaps related ids for the records themselves; 0 (default) leaves ids. */
  depth?: number
  /** False skips the total count when the caller only wants the rows. */
  pagination?: boolean
}

// ── Turning filters into SQL ─────────────────────────────────────────────────

/** Always present, on top of each table's own fields. */
const COMMON: Record<string, Field> = {
  id: { kind: 'number', column: 'id' },
  createdAt: { kind: 'date', column: 'created_at' },
  updatedAt: { kind: 'date', column: 'updated_at' },
}

const fieldOf = (def: Table, name: string): Field => {
  const field = Object.hasOwn(def.fields, name)
    ? def.fields[name]
    : Object.hasOwn(COMMON, name)
      ? COMMON[name]
      : undefined
  if (!field) throw new Error(`Unknown field "${name}" on ${def.table}`)
  return field
}

const isIdLike = (field: Field) => field.kind === 'ref' || field === COMMON.id

/** Undefined means "no row can have this value", e.g. an id of "abc". */
const comparable = (field: Field, value: unknown): unknown => {
  if (value === null) return null
  if (isIdLike(field) || field.kind === 'people') {
    const id = Number(value)
    return value !== '' && Number.isSafeInteger(id) && Math.abs(id) < 2 ** 31 ? id : undefined
  }
  if (field.kind === 'number') return Number.isFinite(Number(value)) ? Number(value) : undefined
  if (field.kind === 'bool') return typeof value === 'boolean' ? value : undefined
  if (field.kind === 'date') {
    const date = new Date(value as string)
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
  }
  return value === undefined ? undefined : String(value)
}

const compile = (def: Table, where: Where, params: unknown[]): string => {
  const bind = (value: unknown) => `$${params.push(value)}`

  const parts = Object.entries(where).flatMap(([name, condition]): string[] => {
    if (condition === undefined) return []

    if (name === 'and' || name === 'or') {
      const inner = (condition as Where[]).map((w) => compile(def, w, params))
      // An empty "or" matches nothing. Never let a missing filter widen a query.
      if (inner.length === 0) return [name === 'and' ? 'true' : 'false']
      return [`(${inner.join(name === 'and' ? ' and ' : ' or ')})`]
    }

    const field = fieldOf(def, name)
    if (field.kind === 'lines') throw new Error(`Cannot filter on "${name}"`)

    if (field.kind === 'people') {
      const id = comparable(field, (condition as { contains?: unknown }).contains)
      if (id === undefined || id === null) return ['false']
      return [
        `exists (select 1 from "${def.table}_rels" r where r.parent_id = t.id and r.path = ${bind(name)} and r.crm_accounts_id = ${bind(id)})`,
      ]
    }

    // Choices are Postgres enums. Compared as text, an unknown value from a URL
    // finds nothing instead of raising an error.
    const column = `t."${field.column}"${field.kind === 'choice' ? '::text' : ''}`

    return Object.entries(condition).map(([operator, raw]) => {
      switch (operator) {
        case 'equals': {
          const value = comparable(field, raw)
          if (value === undefined) return 'false'
          return value === null ? `${column} is null` : `${column} = ${bind(value)}`
        }
        case 'not_equals': {
          const value = comparable(field, raw)
          if (value === undefined) return 'false'
          return value === null
            ? `${column} is not null`
            : `(${column} is null or ${column} <> ${bind(value)})`
        }
        case 'in':
        case 'not_in': {
          const values = (raw as unknown[])
            .map((v) => comparable(field, v))
            .filter((v) => v !== undefined && v !== null)
          if (values.length === 0) return operator === 'in' ? 'false' : 'true'
          const list = values.map(bind).join(', ')
          return operator === 'in'
            ? `${column} in (${list})`
            : `(${column} is null or ${column} not in (${list}))`
        }
        case 'like': {
          const words = String(raw).split(/\s+/).filter(Boolean)
          if (words.length === 0) return 'true'
          const matches = words.map(
            (word) => `${column} ilike ${bind(`%${word.replace(/[\\%_]/g, '\\$&')}%`)}`,
          )
          return `(${matches.join(' and ')})`
        }
        default:
          throw new Error(`Unknown filter "${operator}" on "${name}"`)
      }
    })
  })

  return parts.length > 0 ? parts.join(' and ') : 'true'
}

const orderBy = (def: Table, sort: string | string[] | undefined): string => {
  const keys = [sort ?? '-createdAt'].flat()
  // Ties need a fixed order, or a row can appear on two pages, or on neither.
  if (!keys.some((k) => k.replace('-', '') === 'createdAt')) keys.push('-createdAt')
  const descending = keys.at(-1)!.startsWith('-')

  const columns = keys.map((key) => {
    const field = fieldOf(def, key.replace(/^-/, ''))
    if (!('column' in field)) throw new Error(`Cannot sort by "${key}"`)
    return `t."${field.column}" ${key.startsWith('-') ? 'desc' : 'asc'}`
  })
  return [...columns, `t.id ${descending ? 'desc' : 'asc'}`].join(', ')
}

// ── Rows to records ──────────────────────────────────────────────────────────

const selectList = (def: Table): string =>
  Object.entries({ ...COMMON, ...def.fields })
    .map(([name, field]) => {
      if (field.kind === 'people') {
        return `array(select r.crm_accounts_id from "${def.table}_rels" r where r.parent_id = t.id and r.path = '${name}' and r.crm_accounts_id is not null order by r."order") as "${name}"`
      }
      if (field.kind === 'lines') {
        return `coalesce((select json_agg(json_build_object('id', l.id, 'description', l.description, 'quantity', l.quantity, 'unitAmount', l.unit_amount) order by l._order) from invoices_line_items l where l._parent_id = t.id), '[]'::json) as "${name}"`
      }
      return `t."${field.column}" as "${name}"`
    })
    .join(', ')

const toRecord = (def: Table, row: Data): Data => {
  for (const [name, field] of Object.entries({ ...COMMON, ...def.fields })) {
    const value = row[name]
    if (value === null || value === undefined) continue
    if (field.kind === 'number') row[name] = Number(value)
    if (field.kind === 'date') row[name] = (value as Date).toISOString()
  }
  return row
}

// ── Checking what is written ─────────────────────────────────────────────────

const label = (name: string) =>
  name
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase())

/** One field's value, ready for its column. Throws a message for the person. */
const toColumn = (name: string, field: Field, value: unknown): unknown => {
  const empty = value === null || (field.kind !== 'json' && value === '')
  if (empty) {
    if ('required' in field && field.required) throw new StoreError(`${label(name)} is required.`)
    return null
  }

  const invalid = () => new StoreError(`${label(name)} is not valid.`)
  if (field.kind === 'json') return JSON.stringify(value)

  // Forms send related records as ids, pages sometimes as the record itself.
  const raw =
    field.kind === 'ref' && typeof value === 'object' ? (value as { id: unknown }).id : value
  const result = comparable(field, raw)
  if (result === undefined || result === null) throw invalid()

  if (field.kind === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(result))) throw invalid()
  if (field.kind === 'number') {
    const { min = -Infinity, max = Infinity } = field
    if ((result as number) < min || (result as number) > max) throw invalid()
  }
  return result
}

/** Database refusals, in words rather than constraint names. */
const explain = (err: unknown): Error => {
  const { code, detail, table, column } = err as {
    code?: string
    detail?: string
    table?: string
    column?: string
  }
  if (code === '23505') {
    const taken = detail?.match(/^Key \((\w+)\)/)?.[1]
    return new StoreError(`That ${taken?.replace(/_/g, ' ') ?? 'value'} is already in use.`)
  }
  if (code === '22P02') return new StoreError('One of those choices is not valid.')
  if (code === '23503') return new StoreError('That refers to something that no longer exists.')
  if (code === '23502') {
    return new StoreError(
      column?.endsWith('_id')
        ? `This is still used by ${table?.replace(/_/g, ' ')}. Remove or move those first.`
        : `${label((column ?? 'A field').replace(/_/g, ' '))} is required.`,
    )
  }
  return err instanceof Error ? err : new Error(String(err))
}

// ── The store ────────────────────────────────────────────────────────────────

export class Store {
  private assignments: { clients?: Promise<number[]>; projects?: Promise<number[]> } = {}

  constructor(
    readonly user: SessionUser | null,
    /** Skips access rules. Only `systemDb` sets this. */
    private readonly system = false,
  ) {}

  /** What a member is on. One lookup per request however many tables they open. */
  private readonly assigned: Assignments = {
    clients: () => (this.assignments.clients ??= this.assignedIds('clients')),
    projects: () => (this.assignments.projects ??= this.assignedIds('projects')),
  }

  private async assignedIds(table: 'clients' | 'projects'): Promise<number[]> {
    const rows = await query<{ id: number }>(
      `select distinct parent_id as id from "${table}_rels" where path = 'assignedTo' and crm_accounts_id = $1`,
      [this.user?.id ?? 0],
    )
    return rows.map((r) => r.id)
  }

  private async rule(
    collection: CollectionName,
    op: keyof Table['access'],
  ): Promise<boolean | Where> {
    return this.system ? true : TABLES[collection].access[op](this.user, this.assigned)
  }

  /** The caller's filter plus whatever this person is limited to. */
  private async scoped(
    collection: CollectionName,
    op: keyof Table['access'],
    where: Where | undefined,
  ): Promise<Where> {
    const allowed = await this.rule(collection, op)
    if (allowed === false) throw forbidden()
    const parts = [where, allowed === true ? undefined : allowed].filter((w) => w !== undefined)
    return { and: parts }
  }

  private async rows(
    collection: CollectionName,
    where: Where,
    extra: { sort?: string | string[]; limit?: number; offset?: number; lock?: boolean } = {},
  ): Promise<Data[]> {
    const def = TABLES[collection]
    const params: unknown[] = []
    let sql = `select ${selectList(def)} from "${def.table}" t where ${compile(def, where, params)} order by ${orderBy(def, extra.sort)}`
    if (extra.limit) sql += ` limit $${params.push(extra.limit)}`
    if (extra.offset) sql += ` offset $${params.push(extra.offset)}`
    if (extra.lock) sql += ' for update of t'

    const hidden =
      !this.system && this.user?.collection !== 'crm-accounts' ? (def.hiddenFromClients ?? []) : []

    return (await query<Data>(sql, params)).map((row) => {
      for (const name of hidden) delete row[name]
      return toRecord(def, row)
    })
  }

  /** Swaps related ids for records, for the ones this person may read. */
  private async populate(collection: CollectionName, docs: Data[], depth: number): Promise<void> {
    if (depth < 1 || docs.length === 0) return

    const wanted = new Map<CollectionName, Set<number>>()
    const relations = Object.entries(TABLES[collection].fields).flatMap(([name, field]) =>
      field.kind === 'ref'
        ? [{ name, to: field.to }]
        : field.kind === 'people'
          ? [{ name, to: 'crm-accounts' as const }]
          : [],
    )
    for (const doc of docs) {
      for (const { name, to } of relations) {
        const ids = [doc[name]].flat().filter((id): id is number => typeof id === 'number')
        wanted.set(to, new Set([...(wanted.get(to) ?? []), ...ids]))
      }
    }

    const found = new Map<CollectionName, Map<number, Data>>()
    await Promise.all(
      [...wanted].map(async ([to, ids]) => {
        if (ids.size === 0) return
        const allowed = await this.rule(to, 'read')
        if (allowed === false) return
        const where: Where = {
          and: [{ id: { in: [...ids] } }, ...(allowed === true ? [] : [allowed])],
        }
        const related = await this.rows(to, where)
        await this.populate(to, related, depth - 1)
        found.set(to, new Map(related.map((r) => [r.id as number, r])))
      }),
    )

    for (const doc of docs) {
      for (const { name, to } of relations) {
        const swap = (id: unknown) => found.get(to)?.get(id as number) ?? id
        doc[name] = Array.isArray(doc[name]) ? (doc[name] as unknown[]).map(swap) : swap(doc[name])
      }
    }
  }

  async find<C extends CollectionName>(args: FindArgs<C>): Promise<Page<Records[C]>> {
    const { collection, limit, sort, depth = 0, pagination = true } = args
    const page = Math.max(1, Math.trunc(args.page ?? 1))
    const where = await this.scoped(collection, 'read', args.where)

    const [docs, total] = await Promise.all([
      this.rows(collection, where, { sort, limit, offset: limit ? (page - 1) * limit : 0 }),
      limit && pagination ? this.total(collection, where) : null,
    ])
    await this.populate(collection, docs, depth)

    const totalDocs = total ?? docs.length
    const totalPages = limit && pagination ? Math.max(1, Math.ceil(totalDocs / limit)) : 1
    return {
      docs: docs as unknown as Records[C][],
      totalDocs,
      page,
      totalPages,
      hasPrevPage: page > 1,
      hasNextPage: page < totalPages,
    }
  }

  private async total(collection: CollectionName, where: Where): Promise<number> {
    const def = TABLES[collection]
    const params: unknown[] = []
    const condition = compile(def, where, params)
    const [row] = await query<{ n: number }>(
      `select count(*)::int as n from "${def.table}" t where ${condition}`,
      params,
    )
    return row!.n
  }

  async count(args: { collection: CollectionName; where?: Where }): Promise<{ totalDocs: number }> {
    const where = await this.scoped(args.collection, 'read', args.where)
    return { totalDocs: await this.total(args.collection, where) }
  }

  /** Adds up one number field over every match, in the database. */
  async sum(args: { collection: CollectionName; field: string; where?: Where }): Promise<number> {
    const def = TABLES[args.collection]
    const field = fieldOf(def, args.field)
    if (field.kind !== 'number') throw new Error(`Cannot add up "${args.field}"`)
    const params: unknown[] = []
    const condition = compile(def, await this.scoped(args.collection, 'read', args.where), params)
    const [row] = await query<{ total: string }>(
      `select coalesce(sum(t."${field.column}"), 0) as total from "${def.table}" t where ${condition}`,
      params,
    )
    return Number(row!.total)
  }

  /** Throws when it does not exist, or is not this person's to see. */
  async findByID<C extends CollectionName>(args: {
    collection: C
    id: Id
    depth?: number
  }): Promise<Records[C]> {
    const where = await this.scoped(args.collection, 'read', { id: { equals: args.id } })
    const docs = await this.rows(args.collection, where, { limit: 1 })
    if (!docs[0]) throw notFound()
    await this.populate(args.collection, docs, args.depth ?? 0)
    return docs[0] as unknown as Records[C]
  }

  async create<C extends CollectionName>(args: {
    collection: C
    data: Data
    depth?: number
  }): Promise<Records[C]> {
    const { collection } = args
    if ((await this.rule(collection, 'create')) !== true) throw forbidden()

    const def = TABLES[collection]
    const data = this.prepare(def, args.data, 'create')

    for (const [name, field] of Object.entries(def.fields)) {
      // Choices and ratings have a default in the database; the rest must be sent.
      const defaulted = field.kind === 'choice' || name === 'rating'
      if ('required' in field && field.required && !defaulted && data[name] === undefined) {
        throw new StoreError(`${label(name)} is required.`)
      }
    }

    return transaction(async () => {
      const id = await this.save(collection, data)
      return this.reload(collection, id, args.depth)
    })
  }

  /** By `id`, returns the saved record. By `where`, updates every match. */
  async update<C extends CollectionName>(args: {
    collection: C
    id: Id
    data: Data
    depth?: number
  }): Promise<Records[C]>
  async update<C extends CollectionName>(args: {
    collection: C
    where: Where
    data: Data
  }): Promise<{ docs: Records[C][] }>
  async update<C extends CollectionName>(args: {
    collection: C
    id?: Id
    where?: Where
    data: Data
    depth?: number
  }): Promise<Records[C] | { docs: Records[C][] }> {
    const { collection } = args
    const def = TABLES[collection]
    const where = await this.scoped(collection, 'update', this.target(args))

    return transaction(async () => {
      const existing = await this.rows(collection, where, { lock: true })
      if ('id' in args && !existing[0]) throw notFound()

      const docs: Records[C][] = []
      for (const row of existing) {
        const id = await this.save(collection, this.prepare(def, args.data, 'update', row), row)
        docs.push(await this.reload(collection, id, args.depth))
      }
      return 'id' in args ? docs[0]! : { docs }
    })
  }

  async delete(args: { collection: CollectionName; id?: Id; where?: Where }): Promise<void> {
    const def = TABLES[args.collection]
    const params: unknown[] = []
    const where = await this.scoped(args.collection, 'delete', this.target(args))
    const condition = compile(def, where, params)
    const deleted = await query(
      `delete from "${def.table}" t where ${condition} returning t.id`,
      params,
    ).catch((err) => {
      throw explain(err)
    })
    if ('id' in args && deleted.length === 0) throw notFound()
  }

  /** Everything inside is saved together or not at all. */
  transaction<T>(fn: () => Promise<T>): Promise<T> {
    return transaction(fn)
  }

  /** An update or delete must say what it is aimed at; "everything" is a bug. */
  private target({ id, where }: { id?: Id; where?: Where }): Where {
    if (id !== undefined) return { id: { equals: id } }
    if (where && Object.values(where).some((v) => v !== undefined)) return where
    throw new Error('An id or a filter is required.')
  }

  /** Drops what this person may not set, then applies the table's own rules. */
  private prepare(def: Table, sent: Data, op: 'create' | 'update', existing?: Data): Data {
    const writable = this.system ? null : def.writable(this.user, op)
    const data = Object.fromEntries(
      Object.entries(sent).filter(
        ([name, value]) => value !== undefined && (!writable || writable.includes(name)),
      ),
    )
    if (!def.beforeSave) return data

    const saved = def.beforeSave({ ...existing, ...data }, op, this.user)
    if (!existing) return saved
    // Only what actually changed goes to the database.
    return Object.fromEntries(
      Object.entries(saved).filter(([name, value]) => name in data || value !== existing[name]),
    )
  }

  private async save(collection: CollectionName, data: Data, existing?: Data): Promise<number> {
    const def = TABLES[collection]
    const columns: Record<string, unknown> = {}
    const people: [string, number[]][] = []
    let lines: InvoiceLine[] | undefined

    for (const [name, value] of Object.entries(data)) {
      if (name === 'password' && isAccountCollection(collection)) {
        Object.assign(columns, await hashPassword(String(value)))
        continue
      }
      const field = fieldOf(def, name)
      if (field.kind === 'people') {
        people.push([
          name,
          ((value ?? []) as unknown[]).map((v) =>
            Number(toColumn(name, { kind: 'ref', column: '', to: 'crm-accounts' }, v)),
          ),
        ])
      } else if (field.kind === 'lines') {
        lines = (value ?? []) as InvoiceLine[]
      } else if (!(name in COMMON)) {
        columns[field.column] = toColumn(name, field, value)
      }
    }
    if (typeof columns.email === 'string') columns.email = columns.email.trim().toLowerCase()

    try {
      const names = Object.keys(columns)
      const values = Object.values(columns)
      let id: number
      if (existing) {
        id = existing.id as number
        const sets = [...names.map((n, i) => `"${n}" = $${i + 1}`), 'updated_at = now()'].join(', ')
        await query(`update "${def.table}" set ${sets} where id = $${values.length + 1}`, [
          ...values,
          id,
        ])
      } else {
        const [row] = await query<{ id: number }>(
          names.length > 0
            ? `insert into "${def.table}" (${names.map((n) => `"${n}"`).join(', ')}) values (${names.map((_, i) => `$${i + 1}`).join(', ')}) returning id`
            : `insert into "${def.table}" default values returning id`,
          values,
        )
        id = row!.id
      }

      for (const [path, ids] of people) {
        await query(`delete from "${def.table}_rels" where parent_id = $1 and path = $2`, [
          id,
          path,
        ])
        for (const [i, person] of [...new Set(ids)].entries()) {
          await query(
            `insert into "${def.table}_rels" ("order", parent_id, path, crm_accounts_id) values ($1, $2, $3, $4)`,
            [i + 1, id, path, person],
          )
        }
      }

      if (lines) {
        await query('delete from invoices_line_items where _parent_id = $1', [id])
        for (const [i, line] of lines.entries()) {
          await query(
            'insert into invoices_line_items (_order, _parent_id, id, description, quantity, unit_amount) values ($1, $2, $3, $4, $5, $6)',
            [
              i + 1,
              id,
              line.id || randomUUID(),
              toColumn(
                'description',
                { kind: 'text', column: '', required: true },
                line.description ?? null,
              ),
              toColumn(
                'quantity',
                { kind: 'number', column: '', required: true },
                line.quantity ?? 1,
              ),
              toColumn(
                'unitAmount',
                { kind: 'number', column: '', required: true },
                line.unitAmount ?? null,
              ),
            ],
          )
        }
      }
      return id
    } catch (err) {
      throw explain(err)
    }
  }

  /** What was saved, by id: the write itself was already allowed. */
  private async reload<C extends CollectionName>(
    collection: C,
    id: number,
    depth = 0,
  ): Promise<Records[C]> {
    const docs = await this.rows(collection, { id: { equals: id } })
    await this.populate(collection, docs, depth)
    return docs[0] as unknown as Records[C]
  }
}

/** The app acting for itself: sign-up, the contact form, notifications. */
export const systemDb = new Store(null, true)
