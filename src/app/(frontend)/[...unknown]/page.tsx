import { notFound } from 'next/navigation'

/** Any address no other page claims, so the 404 page has the site around it. */
export default function UnknownPage() {
  notFound()
}
