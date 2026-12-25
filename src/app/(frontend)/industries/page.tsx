import type { Metadata } from 'next'
import React from 'react'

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
      'Web systems, media and branding for energy, property, engineering, retail and corporate clients in Bangladesh and the UK.',
  })
}

export default async function IndustriesPage() {
  const { whatsappHref } = await getSiteSettings()

  return (
    <>
      <PageHero
        title="Work that speaks your industry's language."
        primaryCta={{ label: 'Start a Project', href: '/start-a-project' }}
        secondaryCta={{ label: 'View our work', href: '/work' }}
        subtitle="Energy, property, engineering, retail and corporate clients in Bangladesh and the UK."
      />

      <section className="pb-16 sm:pb-24">
        <div className="container">
          <div>
            <IndustryTiles />
          </div>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source="industries" />
    </>
  )
}
