import { AsyncLocalStorage } from 'node:async_hooks'
import { Pool, type PoolClient, type QueryResultRow } from 'pg'

/**
 * The one Postgres connection pool.
 *
 * Nothing connects until the first query, so importing this during `next build`
 * is safe without a database. Kept on `globalThis` because the dev server
 * re-evaluates modules on every edit and would otherwise leak a pool each time.
 */
const holder = globalThis as unknown as { __evPool?: Pool }

const pool = (): Pool => {
  if (!holder.__evPool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) throw new Error('DATABASE_URL is not set.')
    holder.__evPool = new Pool({
      connectionString,
      // Kept open between clicks; reconnecting costs more than the query.
      idleTimeoutMillis: 5 * 60_000,
    })
    // An idle connection dropping (a database restart) must not kill the server.
    holder.__evPool.on('error', (err) => console.error(`[db] idle connection: ${err.message}`))
  }
  return holder.__evPool
}

/** The connection of the transaction we are inside, if any. */
const current = new AsyncLocalStorage<PoolClient>()

export const query = async <T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> => (await (current.getStore() ?? pool()).query<T>(text, params)).rows

/**
 * Runs `fn` so that every query inside it is saved together or not at all.
 * Nested calls join the outer transaction. Keep the work inside sequential: one
 * transaction is one connection.
 */
export const transaction = async <T>(fn: () => Promise<T>): Promise<T> => {
  if (current.getStore()) return fn()

  const client = await pool().connect()
  let broken: Error | undefined
  try {
    await client.query('BEGIN')
    const result = await current.run(client, fn)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK').catch((e: Error) => {
      broken = e
    })
    throw err
  } finally {
    client.release(broken)
  }
}

/** For scripts and tests, which must close the pool to exit. */
export const closePool = async (): Promise<void> => {
  await holder.__evPool?.end()
  holder.__evPool = undefined
}
