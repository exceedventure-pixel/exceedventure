import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Users } from 'lucide-react'
import React from 'react'

import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { jsonLdScript, webPageSchema, breadcrumbSchema } from '@/utilities/jsonld'
import siteConfig from '@/config/site'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { LetsTalkSection } from '@/components/LetsTalk'
import { HowWeWork } from '@/components/Catalog/HowWeWork'
import { PlaceholderMedia } from '@/components/Catalog/Placeholder'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('about').catch(() => null)
  return generatePageMeta({ slug: 'about', seoDoc, fallbackTitle: 'About Us' })
}

export default async function AboutPage() {
  const [seoDoc, { whatsappHref }] = await Promise.all([
    getPageSEO('about').catch(() => null),
    getSiteSettings(),
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            webPageSchema({
              name: seoDoc?.meta?.title ?? `About Us`,
              description: seoDoc?.meta?.description ?? siteConfig.seo.defaultDescription,
              url: `${siteConfig.url}/about`,
              type: 'AboutPage',
            }),
            breadcrumbSchema([
              { name: 'Home', href: '/' },
              { name: 'About', href: '/about' },
            ]),
          ]),
        }}
      />

      <PageHero
        badge="Company"
        icon={Users}
        title="We make brands "
        titleAccent="look serious."
        outlineWord="About"
        primaryCta={{ label: 'Start a Project', href: '/start-a-project' }}
        secondaryCta={{ label: 'See our work', href: '/work' }}
        subtitle="A creative and digital team working with developers, NGOs, hotels and growing brands in Bangladesh and the UK."
      />

      <section className="pb-16 sm:pb-20">
        <div className="container">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
            <Reveal className="space-y-5 text-base leading-relaxed text-foreground/80 sm:text-lg">
              {/* TODO(content): the founders' story in their own words. */}
              <p>
                Exceed Venture makes the things that decide how a brand is seen: the film, the
                photos, the identity, the printed materials and the website. We also build the
                ecommerce and retail systems that keep a shop running behind it.
              </p>
              <p>
                Most clients come to us for one project and stay on a monthly package for social
                media, content, ads, virtual assistants or website care, so the work keeps looking
                the way it did on launch day.
              </p>
              <Link
                href="/about/clients"
                className="inline-flex items-center gap-1.5 text-base font-medium text-primary"
              >
                Who we work with <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
            <Reveal delay={120}>
              {/* TODO(content): team or office photo. */}
              <PlaceholderMedia
                label="Team / office photo — placeholder"
                className="h-[360px] rounded-2xl"
              />
            </Reveal>
          </div>
        </div>
      </section>

      <HowWeWork />

      <LetsTalkSection whatsappHref={whatsappHref} source="about" />
    </>
  )
}
