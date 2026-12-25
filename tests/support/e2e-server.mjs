/**
 * The built site on its own port with its own empty database, so browser tests
 * never write to the one you work with. Playwright starts and stops this.
 */
import { spawn } from 'node:child_process'
import { createDatabase } from './database.mjs'
import { ADMIN, E2E_DATABASE, PORT } from './e2e.mjs'

const child = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: await createDatabase(E2E_DATABASE),
      CRM_ADMIN_EMAIL: ADMIN.email,
      CRM_ADMIN_PASSWORD: ADMIN.password,
      // Tests must never send a real email.
      RESEND_API_KEY: '',
    },
  },
)
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill())
child.on('exit', (code) => process.exit(code ?? 0))
