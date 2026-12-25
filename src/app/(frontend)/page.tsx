import type { Metadata } from 'next'
import React from 'react'

import { getPageSEO } from '@/utilities/getPageSEO'
import { getTestimonials } from '@/utilities/getTestimonials'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { generatePageMeta } from '@/utilities/generateMeta'
import { jsonLdScript, webPageSchema, breadcrumbSchema } from '@/utilities/jsonld'
import siteConfig from '@/config/site'

import { LetsTalkSection } from '@/components/LetsTalk'
import { HomeHero } from '@/components/Home/HomeHero'
import { WorkWall } from '@/components/Home/WorkWall'
import { DivisionCards } from '@/components/Home/DivisionCards'
import { FeaturedProjects } from '@/components/Home/FeaturedProjects'
import { OpenCommerceSection } from '@/components/Home/OpenCommerceSection'
import { TestimonialSlots } from '@/components/Home/TestimonialSlots'
import { CompanyFacts } from '@/components/Home/CompanyFacts'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('home').catch(() => null)
  // A bare title: buildTitle appends the "%s | Exceed Venture" template.
  return generatePageMeta({
    slug: '/',
    seoDoc,
    fallbackTitle: 'Web Systems, Media & Branding Company in Bangladesh',
  })
}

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

      {/* Proof before pitch: the work comes ahead of what we offer. */}
      <div className="min-h-screen overflow-x-clip">
        <HomeHero />
        <WorkWall />
        <DivisionCards />
        <OpenCommerceSection />
        <FeaturedProjects />
        <TestimonialSlots items={testimonials} />
        <CompanyFacts />
        <LetsTalkSection whatsappHref={whatsappHref} source="home" />
      </div>
    </>
  )
}
