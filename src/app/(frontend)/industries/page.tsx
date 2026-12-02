import type { Metadata } from 'next'
import React from 'react'
import { Building2 } from 'lucide-react'

import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { PageHero } from '@/components/PageHero'
import { LetsTalkSection } from '@/components/LetsTalk'
import { IndustryTiles } from '@/components/Catalog/IndustryTiles'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('industries').catch(() => null)
  return generatePageMeta({
    slug: 'industries',
    seoDoc,
    fallbackTitle: 'Industries',
    fallbackDescription:
      'Video, photography, branding, websites and retail systems for real estate, NGOs, hospitality, retail, events and growing brands.',
  })
}

export default async function IndustriesPage() {
  const { whatsappHref } = await getSiteSettings()

  return (
    <>
      <PageHero
        badge="Industries"
        icon={Building2}
        title="Work that speaks "
        titleAccent="your industry's language."
        outlineWord="Industries"
        primaryCta={{ label: 'Start a Project', href: '/start-a-project' }}
        secondaryCta={{ label: 'View our work', href: '/work' }}
        subtitle="Developers, NGOs, hotels, retailers and growing brands in Bangladesh and the UK."
      />

      <section className="pb-16 sm:pb-24">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <IndustryTiles />
          </div>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source="industries" />
    </>
  )
}
