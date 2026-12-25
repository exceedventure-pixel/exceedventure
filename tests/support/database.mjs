/**
 * A throwaway database next to the real one, on the server DATABASE_URL points
 * to. Tests only ever touch databases named here, never the real one.
 */
import 'dotenv/config'
import { spawnSync } from 'node:child_process'
import pg from 'pg'

const urlFor = (name) => {
  const url = new URL(process.env.DATABASE_URL)
  url.pathname = `/${name}`
  return url.toString()
}

const onServer = async (...statements) => {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await db.connect()
  try {
    for (const sql of statements) await db.query(sql)
  } finally {
    await db.end()
  }
}

/** Empty, with the migrations applied. Returns its connection string. */
export const createDatabase = async (name) => {
  await onServer(`drop database if exists "${name}" with (force)`, `create database "${name}"`)
  const url = urlFor(name)
  const { status, stderr } = spawnSync(process.execPath, ['db/migrate.mjs'], {
    env: { ...process.env, DATABASE_URL: url },
    encoding: 'utf8',
  })
  if (status !== 0) throw new Error(stderr)
  return url
}

export const dropDatabase = (name) => onServer(`drop database if exists "${name}" with (force)`)
