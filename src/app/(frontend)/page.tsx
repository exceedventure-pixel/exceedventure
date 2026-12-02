import type { Metadata } from 'next'
import React from 'react'

import { getPageSEO } from '@/utilities/getPageSEO'
import { getTestimonials } from '@/utilities/getTestimonials'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { generatePageMeta } from '@/utilities/generateMeta'
import { jsonLdScript, webPageSchema, breadcrumbSchema } from '@/utilities/jsonld'
import siteConfig from '@/config/site'
import { CASE_STUDIES, industryName } from '@/config/catalog'

import { Reveal } from '@/components/Reveal'
import { StackedCarousel } from '@/components/StackedCarousel'
import { WebsiteShowcaseSection } from '@/components/WebsiteShowcase'
import { SHOWCASE_ITEMS } from '@/components/WebsiteShowcase/items'
import { WhatWeDo } from '@/components/WhatWeDo'
import { LetsTalkSection } from '@/components/LetsTalk'
import { HomeHero } from '@/components/Home/HomeHero'
import { LogoStrip } from '@/components/Home/LogoStrip'
import { ShowreelSection } from '@/components/Home/ShowreelSection'
import { RetailSpotlight } from '@/components/Home/RetailSpotlight'
import { TestimonialSlots } from '@/components/Home/TestimonialSlots'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { IndustryTiles } from '@/components/Catalog/IndustryTiles'
import { HowWeWork } from '@/components/Catalog/HowWeWork'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('home').catch(() => null)
  // A bare title: buildTitle appends the "%s | Exceed Venture" template.
  return generatePageMeta({
    slug: '/',
    seoDoc,
    fallbackTitle: 'We make brands look serious',
  })
}

/** The live client sites, tagged with industry and country from the catalogue. */
const showcase = SHOWCASE_ITEMS.map((item) => {
  const study = CASE_STUDIES.find((c) => c.url === item.url)
  return {
    ...item,
    industry: study?.industries[0] ? industryName(study.industries[0]) : null,
    country: study?.country ?? null,
  }
})

export default async function HomePage() {
  const [seoDoc, testimonials, { whatsappHref }] = await Promise.all([
    getPageSEO('home').catch(() => null),
    getTestimonials(),
    getSiteSettings(),
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            webPageSchema({
              name: seoDoc?.meta?.title ?? siteConfig.seo.defaultTitle,
              description: seoDoc?.meta?.description ?? siteConfig.seo.defaultDescription,
              url: siteConfig.url,
            }),
            breadcrumbSchema([{ name: 'Home', href: '/' }]),
          ]),
        }}
      />

      {/* `overflow-x-clip`, not `hidden`: hidden would make this a scroll
          container and clip the showcase's outline word above its top edge. */}
      <div className="min-h-screen overflow-x-clip">
        {/* 1. Hero over the showreel */}
        <HomeHero />

        {/* 2. Trusted by */}
        <LogoStrip />

        {/*
         * Numbers bar — slot reserved, to be filled with real figures later.
         * TODO(content): only real, verifiable numbers.
         *
         * <NumbersBar
         *   items={[
         *     { value: '—', label: 'Projects delivered' },
         *     { value: '—', label: 'Clients in BD and the UK' },
         *     { value: '—', label: 'Years in business' },
         *   ]}
         * />
         */}

        {/* 3. What we do */}
        <WhatWeDo />

        {/* 4. Showreel */}
        <ShowreelSection />

        {/* 5. Proof, not a portfolio — live client sites */}
        <WebsiteShowcaseSection items={showcase} />

        {/* 6. A look at what we make */}
        <section
          className="relative pb-20 pt-4 sm:pb-28 sm:pt-6"
          aria-labelledby="our-work-heading"
        >
          <div className="container">
            <Reveal className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
                Our work
              </span>
              <h2
                id="our-work-heading"
                className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
              >
                A look at what we <span className="text-primary">make</span>
              </h2>
            </Reveal>
          </div>
          <div className="mt-16 w-full pb-20 sm:mt-20">
            <StackedCarousel />
          </div>
        </section>

        {/* 7. Ecommerce & retail systems */}
        <RetailSpotlight />

        {/* 8. Industries */}
        <section className="py-16 sm:py-20" aria-labelledby="industries-heading">
          <div className="container">
            <div className="mx-auto max-w-6xl">
              <SectionHeading
                id="industries-heading"
                eyebrow="Industries we serve"
                title="Fluent in"
                accent="your industry"
                className="mb-8"
              />
              <IndustryTiles />
            </div>
          </div>
        </section>

        {/* 9. How we work */}
        <HowWeWork />

        {/* 10. Testimonials */}
        <TestimonialSlots items={testimonials} />

        {/* 11. Final CTA with the short form and WhatsApp */}
        <LetsTalkSection whatsappHref={whatsappHref} source="home" />
      </div>
    </>
  )
}
