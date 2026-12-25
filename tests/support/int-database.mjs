import { createDatabase, dropDatabase } from './database.mjs'

const NAME = 'exceedventure_test'

export default async function setup() {
  process.env.DATABASE_URL_REAL = process.env.DATABASE_URL
  const url = await createDatabase(NAME)
  process.env.DATABASE_URL = url
  return async () => {
    process.env.DATABASE_URL = process.env.DATABASE_URL_REAL
    await dropDatabase(NAME)
  }
}
