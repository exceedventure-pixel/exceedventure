import { signIn } from '@/crm/session'
import { systemDb } from '@/db/store'

/**
 * Client self-registration.
 *
 * THE RULE THAT MATTERS: a signup always creates a **brand-new** company and
 * joins that. It never joins an existing one and never takes a company id from
 * the request, or anyone could register and read another client's invoices.
 * Moving someone to the right company is a deliberate step for the team, in
 * /crm/requests.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return Response.json({ message: 'Invalid request body.' }, { status: 400 })

  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
  const name = text(body.name)
  const email = text(body.email).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''

  if (!EMAIL_RE.test(email)) {
    return Response.json({ message: 'Enter a valid email address.' }, { status: 400 })
  }
  if (password.length < 10) {
    return Response.json({ message: 'Password must be at least 10 characters.' }, { status: 400 })
  }

  try {
    const taken = await systemDb.count({
      collection: 'client-accounts',
      where: { email: { equals: email } },
    })
    if (taken.totalDocs > 0) {
      return Response.json(
        { message: 'If that address can be registered, you can now sign in.' },
        { status: 202 },
      )
    }

    // Together, so a failed account never leaves an empty company behind.
    const account = await systemDb.transaction(async () => {
      const client = await systemDb.create({
        collection: 'clients',
        data: { name: text(body.company) || name || email, status: 'lead' },
      })
      return systemDb.create({
        collection: 'client-accounts',
        data: {
          name: name || undefined,
          email,
          password,
          client: client.id,
          provider: 'password',
          approvalStatus: 'pending',
        },
      })
    })

    return Response.json(
      { ok: true },
      { status: 201, headers: { 'Set-Cookie': await signIn('client-accounts', account.id) } },
    )
  } catch (err) {
    console.error(`[portal] signup failed: ${err instanceof Error ? err.message : err}`)
    return Response.json({ message: 'Could not complete signup.' }, { status: 500 })
  }
}
