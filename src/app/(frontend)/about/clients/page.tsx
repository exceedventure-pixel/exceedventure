import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'
import { ArrowRight } from 'lucide-react'

import { CASE_STUDIES, INDUSTRIES } from '@/config/catalog'
import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { LetsTalkSection } from '@/components/LetsTalk'
import { Breadcrumb } from '@/components/Catalog/Breadcrumb'
import { PageSchema } from '@/components/Catalog/PageSchema'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { PlaceholderNote } from '@/components/Catalog/Placeholder'
import { cardHover, cardSurface, tagClass } from '@/components/Catalog/styles'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('about/clients').catch(() => null)
  return generatePageMeta({
    slug: 'about/clients',
    seoDoc,
    fallbackTitle: 'Clients',
    fallbackDescription: 'The organisations we work with, by industry.',
  })
}

const trail = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Clients', href: '/about/clients' },
]

export default async function ClientsPage() {
  const { whatsappHref } = await getSiteSettings()
  const groups = INDUSTRIES.map((industry) => ({
    industry,
    clients: CASE_STUDIES.filter((c) => c.industries.includes(industry.slug)),
  }))

  return (
    <>
      <PageSchema name="Clients" trail={trail} />
      <section className="pb-16 pt-8 sm:pb-24 sm:pt-10">
        <Breadcrumb trail={trail} />
        <div className="container mt-8">
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              as="h1"
              eyebrow="Clients"
              title="Who we"
              accent="work with"
              sub="Grouped by industry. Each links to the work we did for them."
              className="mb-8"
            />
            {/* TODO(content): client logos, and clients without a public case study. */}
            <PlaceholderNote className="mb-10">
              Only clients with a live case study are listed. Add logos and the rest of the client
              list in src/config/catalog.ts.
            </PlaceholderNote>

            <div className="space-y-10">
              {groups.map(({ industry, clients }) => (
                <div key={industry.slug}>
                  <div className="mb-4 flex items-center gap-4">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground sm:text-sm">
                      {industry.name}
                    </h2>
                    <div className="h-px flex-1 bg-border" />
                    <Link
                      href={industry.href}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary"
                    >
                      Industry page <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                  {clients.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {clients.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/work/${c.slug}`}
                          className={`flex flex-col gap-2 p-4 ${cardSurface} ${cardHover}`}
                        >
                          <span className="text-base font-semibold">{c.client}</span>
                          {c.country && <span className={`w-fit ${tagClass}`}>{c.country}</span>}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground/70">No clients listed yet.</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source="clients" />
    </>
  )
}
