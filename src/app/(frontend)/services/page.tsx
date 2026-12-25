import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'
import { ArrowRight } from 'lucide-react'

import { DIVISIONS, SUPPORT_SERVICES } from '@/config/divisions'
import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { PageHero } from '@/components/PageHero'
import { LetsTalkSection } from '@/components/LetsTalk'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { ServiceCards } from '@/components/Catalog/ServiceCards'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('services').catch(() => null)
  return generatePageMeta({
    slug: 'services',
    seoDoc,
    fallbackTitle: 'Services',
    fallbackDescription:
      'Websites, lead automation, ecommerce, video, photography, social media, branding and print from Exceed Venture, for businesses in Bangladesh and the UK.',
  })
}

export default async function ServicesPage() {
  const { whatsappHref } = await getSiteSettings()

  return (
    <>
      <PageHero
        title="Three divisions, one company."
        primaryCta={{ label: 'Start a Project', href: '/start-a-project' }}
        secondaryCta={{ label: 'See packages', href: '/packages' }}
        subtitle="Web systems, media and branding, each handled by its own division."
      />

      {DIVISIONS.map((d) => (
        <section
          key={d.slug}
          className="section-y border-t border-border"
          aria-labelledby={`${d.slug}-heading`}
        >
          <div className="container">
            <div>
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <SectionHeading id={`${d.slug}-heading`} title={d.name} sub={d.line} />
                <Link
                  href={d.href}
                  className="inline-flex min-h-12 items-center gap-1.5 text-base font-medium text-primary"
                >
                  Visit {d.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <ServiceCards slugs={d.services} />
            </div>
          </div>
        </section>
      ))}

      <section
        className="border-t border-border bg-surface section-y"
        aria-labelledby="support-heading"
      >
        <div className="container">
          <div>
            <SectionHeading
              id="support-heading"
              title="Operations support"
              sub="Trained assistants for UK property hosts and small teams, provided by Exceed Venture directly."
              className="mb-10 sm:mb-14"
            />
            <ServiceCards slugs={SUPPORT_SERVICES} />
          </div>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source="services" />
    </>
  )
}
