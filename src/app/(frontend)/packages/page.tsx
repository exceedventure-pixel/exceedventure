import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'
import { ArrowRight } from 'lucide-react'

import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { LetsTalkSection } from '@/components/LetsTalk'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { PackagesBoard } from '@/components/Catalog/PackagesBoard'
import { PlaceholderNote } from '@/components/Catalog/Placeholder'
import { cardSurface } from '@/components/Catalog/styles'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('packages').catch(() => null)
  return generatePageMeta({
    slug: 'packages',
    seoDoc,
    fallbackTitle: 'Packages',
    fallbackDescription:
      'Monthly packages for social media, content, ads, virtual assistants and website care, plus fixed packages for websites, event coverage and brand starters.',
  })
}

export default async function PackagesPage() {
  const { whatsappHref } = await getSiteSettings()

  return (
    <>
      <section className="pb-16 pt-16 sm:pb-24 sm:pt-24">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              as="h1"
              eyebrow="Packages"
              title="Clear prices for"
              accent="regular work."
              sub="Monthly packages keep things running. Fixed packages cover the common one-offs. Prices in Bangladeshi Taka or British Pounds."
              className="mb-8"
            />
            {/* TODO(content): prices — src/config/catalog.ts → PACKAGES. */}
            <PlaceholderNote className="mb-8">
              Prices and inclusions are not final. Fill them in before launch.
            </PlaceholderNote>

            <PackagesBoard />

            <div
              className={`mt-12 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between ${cardSurface}`}
            >
              <div>
                <p className="text-xl font-bold">Everything else is quoted per project</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Films, shoots, websites, branding and retail systems are priced to the brief.
                </p>
              </div>
              <Link
                href="/start-a-project"
                className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background"
              >
                Start a Project <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source="packages" />
    </>
  )
}
