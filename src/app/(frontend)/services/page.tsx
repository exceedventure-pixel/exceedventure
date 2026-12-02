import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'
import { ArrowRight } from 'lucide-react'

import { MONTHLY_SERVICES, PROJECT_SERVICES } from '@/config/catalog'
import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { PageHero } from '@/components/PageHero'
import { LetsTalkSection } from '@/components/LetsTalk'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { ServiceCards } from '@/components/Catalog/ServiceCards'
import { Layers } from 'lucide-react'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('services').catch(() => null)
  return generatePageMeta({
    slug: 'services',
    seoDoc,
    fallbackTitle: 'Services',
    fallbackDescription:
      'Photo and video, websites, branding and print, ecommerce systems, and monthly support for social media, content, ads, assistants and website care.',
  })
}

export default async function ServicesPage() {
  const { whatsappHref } = await getSiteSettings()

  return (
    <>
      <PageHero
        badge="Services"
        icon={Layers}
        title="Everything a brand needs to "
        titleAccent="look serious."
        outlineWord="Services"
        primaryCta={{ label: 'Start a Project', href: '/start-a-project' }}
        secondaryCta={{ label: 'See packages', href: '/packages' }}
        subtitle="Project work when you need something made, and monthly support to keep it going."
      />

      <section className="py-16 sm:py-20" aria-labelledby="project-heading">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              id="project-heading"
              eyebrow="Project work"
              title="Made once,"
              accent="made well"
              className="mb-8"
            />
            <ServiceCards slugs={PROJECT_SERVICES.map((s) => s.slug)} className="lg:grid-cols-2" />
          </div>
        </div>
      </section>

      <section className="bg-muted/30 py-16 sm:py-20" aria-labelledby="monthly-heading">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <SectionHeading
                id="monthly-heading"
                eyebrow="Monthly support"
                title="Kept going,"
                accent="every month"
              />
              <Link
                href="/packages"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary"
              >
                See packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ServiceCards slugs={MONTHLY_SERVICES.map((s) => s.slug)} />
          </div>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source="services" />
    </>
  )
}
