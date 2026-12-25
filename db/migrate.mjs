/**
 * Brings the database up to date. Runs before every start (see the Dockerfile);
 * locally: pnpm migrate
 *
 * Applies the files in db/migrations it has not applied before, in name order,
 * each one completely or not at all. To change the database, add the next
 * numbered file. Never edit one that has been deployed.
 *
 * The first file describes the tables this app started from. On a database that
 * already has them nothing is created or changed: they are compared with the
 * file, and if anything is missing this stops before the server starts.
 */
import { readFileSync, readdirSync } from 'node:fs'
import pg from 'pg'

const dir = new URL('./migrations/', import.meta.url)
const files = readdirSync(dir)
  .filter((name) => name.endsWith('.sql'))
  .sort()
const sqlOf = (name) => readFileSync(new URL(name, dir), 'utf8')

const db = new pg.Client({ connectionString: process.env.DATABASE_URL })
db.on('notice', (n) => {
  if (n.message?.startsWith('Kept')) console.log(`[migrate] ${n.message}`)
})

/** Builds the first migration in a scratch schema and lists what we lack. */
const missingFrom = async (sql) => {
  await db.query('BEGIN')
  try {
    await db.query('CREATE SCHEMA ev_expected')
    await db.query('SET LOCAL search_path TO ev_expected')
    await db.query(sql)
    const columns = await db.query(`
      select table_name || '.' || column_name as name from (
        select table_name, column_name, udt_name from information_schema.columns where table_schema = 'ev_expected'
        except
        select table_name, column_name, udt_name from information_schema.columns where table_schema = 'public'
      ) x order by 1`)
    const choices = await db.query(`
      with labels as (
        select n.nspname, t.typname || ' "' || e.enumlabel || '"' as name
        from pg_enum e join pg_type t on t.oid = e.enumtypid join pg_namespace n on n.oid = t.typnamespace
      )
      select name from labels where nspname = 'ev_expected'
      except select name from labels where nspname = 'public' order by 1`)
    return [...columns.rows, ...choices.rows].map((row) => row.name)
  } finally {
    await db.query('ROLLBACK')
  }
}

try {
  await db.connect()
  // Two servers starting together take turns.
  await db.query('select pg_advisory_lock(727001)')
  await db.query(
    'create table if not exists app_migrations (name text primary key, applied_at timestamptz not null default now())',
  )
  const applied = new Set(
    (await db.query('select name from app_migrations')).rows.map((r) => r.name),
  )

  for (const name of files.filter((f) => !applied.has(f))) {
    const sql = sqlOf(name)
    const {
      rows: [{ exists }],
    } = await db.query("select to_regclass('public.crm_accounts') is not null as exists")

    if (name === files[0] && exists) {
      const missing = await missingFrom(sql)
      if (missing.length > 0) {
        throw new Error(
          `The existing database does not match ${name}. Missing: ${missing.join(', ')}`,
        )
      }
      await db.query('insert into app_migrations (name) values ($1)', [name])
      console.log(`[migrate] ${name}: already in place`)
      continue
    }

    await db.query('BEGIN')
    try {
      await db.query(sql)
      await db.query('insert into app_migrations (name) values ($1)', [name])
      await db.query('COMMIT')
    } catch (err) {
      await db.query('ROLLBACK')
      throw err
    }
    console.log(`[migrate] ${name}: applied`)
  }
  console.log('[migrate] Database is up to date.')
} catch (err) {
  console.error(`[migrate] ${err instanceof Error ? err.message : err}`)
  process.exitCode = 1
} finally {
  await db.end().catch(() => {})
}
