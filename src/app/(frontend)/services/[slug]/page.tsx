import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import React from 'react'
import { ArrowRight, Check } from 'lucide-react'

import { SERVICES, caseStudiesFor, getService } from '@/config/catalog'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { brandTokens } from '@/components/ServiceDetail/colors'
import { SplitHero } from '@/components/SplitHero'
import { Reveal } from '@/components/Reveal'
import { LetsTalkSection } from '@/components/LetsTalk'
import { Breadcrumb, type Crumb } from '@/components/Catalog/Breadcrumb'
import { PageSchema } from '@/components/Catalog/PageSchema'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { CaseStudyCard } from '@/components/Catalog/CaseStudyCard'
import { IndustryTiles } from '@/components/Catalog/IndustryTiles'
import { PackagesBoard } from '@/components/Catalog/PackagesBoard'
import { FaqList } from '@/components/Catalog/FaqList'
import { PlaceholderNote } from '@/components/Catalog/Placeholder'
import { cardSurface } from '@/components/Catalog/styles'

/**
 * One page per service, all from the same template:
 * outcome hero with media → what you get → related work → industries →
 * packages (or "Quoted per project") → FAQ → CTA.
 *
 * Content lives in src/config/catalog.ts (SERVICES).
 */

export const dynamicParams = false
export const revalidate = 3600

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const service = getService(slug)
  if (!service) return {}
  return generatePageMeta({
    slug: `services/${service.slug}`,
    fallbackTitle: service.name,
    fallbackDescription: service.hero.sub,
  })
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const service = getService(slug)
  if (!service) notFound()

  const { whatsappHref } = await getSiteSettings()
  const work = caseStudiesFor({ service: service.slug })
  const groupLabel = service.group === 'project' ? 'Project work' : 'Monthly support'

  const trail: Crumb[] = [
    { name: 'Home', href: '/' },
    { name: 'Services', href: '/services' },
    { name: service.name, href: service.href },
  ]

  return (
    <>
      <PageSchema
        name={service.name}
        description={service.hero.sub}
        trail={trail}
        service={{ offers: service.deliverables, serviceType: groupLabel }}
      />

      <SplitHero
        headingId="service-hero-heading"
        badge={service.name}
        icon={service.icon}
        tokens={brandTokens}
        headline={`${service.hero.headline} `}
        headlineAccent={service.hero.accent}
        sub={service.hero.sub}
        primaryCta={{ label: 'Start a Project', href: `/start-a-project?service=${service.slug}` }}
        secondaryCta={{ label: 'See our work', href: `/work?service=${service.slug}` }}
        breadcrumb={<Breadcrumb trail={trail} />}
        media={service.hero.media}
        cardLabel={service.hero.media ? undefined : `${service.name} — media placeholder`}
        outlineWord={service.name.split(' ')[0]}
      />

      {/* What you get */}
      <section className="py-16 sm:py-20" aria-labelledby="deliverables-heading">
        <div className="container">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <SectionHeading
              id="deliverables-heading"
              eyebrow={groupLabel}
              title="What you"
              accent="get"
              sub={service.outcome + '.'}
            />
            <Reveal>
              <ul className={`grid gap-3 p-5 sm:grid-cols-2 sm:p-6 ${cardSurface}`}>
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              {service.platforms && (
                <p className="mt-4 text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">Platforms: </span>
                  {service.platforms.join(', ')}
                </p>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Related work */}
      <section className="bg-muted/30 py-16 sm:py-20" aria-labelledby="work-heading">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <SectionHeading
                id="work-heading"
                eyebrow="Related work"
                title="Recent"
                accent="projects"
              />
              <Link
                href={`/work?service=${service.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary"
              >
                All work <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            {work.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {work.slice(0, 3).map((study) => (
                  <CaseStudyCard key={study.slug} study={study} />
                ))}
              </div>
            ) : (
              // TODO(content): add case studies for this service in catalog.ts.
              <PlaceholderNote>No case studies tagged with this service yet.</PlaceholderNote>
            )}
          </div>
        </div>
      </section>

      {/* Industries */}
      <section className="py-16 sm:py-20" aria-labelledby="industries-heading">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              id="industries-heading"
              eyebrow="Industries"
              title="Who it's"
              accent="for"
              className="mb-8"
            />
            <IndustryTiles only={service.industries} />
          </div>
        </div>
      </section>

      {/* Packages or quoted */}
      <section className="bg-muted/30 py-16 sm:py-20" aria-labelledby="pricing-heading">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              id="pricing-heading"
              eyebrow="Pricing"
              title="Packages"
              className="mb-4"
            />
            {service.packages.length > 0 ? (
              <>
                <PackagesBoard ids={service.packages} />
                <p className="mt-6 text-sm text-muted-foreground">
                  Need something different? Everything else is{' '}
                  <Link
                    href="/start-a-project"
                    className="font-medium text-primary hover:underline"
                  >
                    quoted per project
                  </Link>
                  .
                </p>
              </>
            ) : (
              <div
                className={`flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between ${cardSurface}`}
              >
                <div>
                  <p className="text-xl font-bold">Quoted per project</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Every setup is different. Send a short brief and we will come back with a plan
                    and a fixed quote.
                  </p>
                </div>
                <Link
                  href={`/start-a-project?service=${service.slug}`}
                  className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background"
                >
                  Get a quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20" aria-labelledby="faq-heading">
        <div className="container">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.6fr]">
            <SectionHeading id="faq-heading" eyebrow="FAQ" title="Questions," accent="answered" />
            <div>
              <PlaceholderNote className="mb-4">FAQ answers still to be written.</PlaceholderNote>
              <FaqList faqs={service.faqs} />
            </div>
          </div>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source={`service:${service.slug}`} />
    </>
  )
}
