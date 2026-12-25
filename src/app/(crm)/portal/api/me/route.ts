import { currentAccount } from '@/crm/session'

/** "Is a client signed in?" for the public site's header, so it can greet them. */
export async function GET() {
  const user = await currentAccount('client-accounts')
  return Response.json({
    // Only these three: this answers on the public site.
    user: user ? { id: user.id, email: user.email, name: user.name ?? null } : null,
  })
}
