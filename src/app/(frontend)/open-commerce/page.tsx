import type { Metadata } from 'next'
import React from 'react'
import { ArrowUpRight } from 'lucide-react'

import { cn } from '@/utilities/ui'
import { OPEN_COMMERCE } from '@/config/divisions'
import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { largeButton, tealButton } from '@/utilities/ctaStyles'
import { cardSurface } from '@/components/Catalog/styles'
import { Breadcrumb, type Crumb } from '@/components/Catalog/Breadcrumb'
import { PageSchema } from '@/components/Catalog/PageSchema'
import { PlaceholderMedia } from '@/components/Catalog/Placeholder'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { ThemedLogo } from '@/components/Division/DivisionLogo'
import { LetsTalkSection } from '@/components/LetsTalk'

export const dynamic = 'force-static'
export const revalidate = 3600

const DESCRIPTION =
  'Open Commerce by Exceed Venture is one panel for messages, orders, stock and couriers, built for Bangladeshi shops that sell on Facebook and Messenger.'

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('open-commerce').catch(() => null)
  return generatePageMeta({
    slug: 'open-commerce',
    seoDoc,
    fallbackTitle: 'Open Commerce: Order Management for Facebook Shops',
    fallbackDescription: DESCRIPTION,
  })
}

const trail: Crumb[] = [
  { name: 'Home', href: '/' },
  { name: OPEN_COMMERCE.name, href: OPEN_COMMERCE.href },
]

export default async function OpenCommercePage() {
  const { whatsappHref } = await getSiteSettings()

  return (
    <>
      <PageSchema name={OPEN_COMMERCE.name} description={DESCRIPTION} trail={trail} />

      <section
        data-header-transparent=""
        className="-mt-[var(--header-h)] pt-[var(--header-h)]"
        aria-labelledby="oc-title"
      >
        <div className="pt-4">
          <Breadcrumb trail={trail} />
        </div>
        <div className="container flex flex-col items-center py-16 text-center sm:py-24">
          <ThemedLogo
            name={OPEN_COMMERCE.name}
            logo={OPEN_COMMERCE.logo}
            className="h-14 sm:h-16"
          />
          <h1 id="oc-title" className="type-hero mt-10 max-w-[18ch] sm:mt-12">
            Run a Facebook shop from one panel.
          </h1>
          <p className="type-lede mt-7 max-w-3xl text-muted-foreground">{OPEN_COMMERCE.sub}</p>
          <a
            href={OPEN_COMMERCE.site}
            target="_blank"
            rel="noopener"
            className={cn(tealButton, largeButton, 'mt-9 w-full sm:mt-11 sm:w-auto')}
          >
            Visit opencommerce.studio <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
        <div className="container">
          {/* TODO(content): a screenshot of the Open Commerce panel. */}
          <PlaceholderMedia
            label="Product screenshot to be added"
            className="aspect-[4/3] w-full rounded-3xl sm:aspect-[16/9]"
          />
        </div>
      </section>

      <section className="section-y" aria-labelledby="oc-features">
        <div className="container">
          <SectionHeading id="oc-features" title="What it does" className="mb-10 sm:mb-14" />
          <ul className="grid gap-3 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
            {OPEN_COMMERCE.features.map((feature) => (
              <li key={feature.title} className={cn('p-7 sm:p-10', cardSurface)}>
                <h3 className="type-title">{feature.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{feature.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source="open-commerce" />
    </>
  )
}
