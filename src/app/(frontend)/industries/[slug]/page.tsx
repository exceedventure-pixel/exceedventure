import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import React from 'react'
import { ArrowRight, Plus } from 'lucide-react'

import { INDUSTRIES, caseStudiesFor, getIndustry, getService } from '@/config/catalog'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { LetsTalkSection } from '@/components/LetsTalk'
import { Breadcrumb, type Crumb } from '@/components/Catalog/Breadcrumb'
import { PageSchema } from '@/components/Catalog/PageSchema'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { CaseStudyCard } from '@/components/Catalog/CaseStudyCard'
import { PlaceholderNote } from '@/components/Catalog/Placeholder'
import { cardHover, cardSurface } from '@/components/Catalog/styles'

/**
 * One page per industry: hero in their language → their problems mapped to
 * services → case studies from that industry → a suggested bundle → CTA.
 *
 * Content lives in src/config/catalog.ts (INDUSTRIES).
 */

export const revalidate = 3600

// Not `dynamicParams = false`: with it, clearing the cache from the CRM turns
// every one of these pages into a 404. Unknown slugs reach notFound() below.
export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const industry = getIndustry(slug)
  if (!industry) return {}
  return generatePageMeta({
    slug: `industries/${industry.slug}`,
    title: industry.name,
    description: industry.hero.sub,
    noindex: !industry.live,
  })
}

export default async function IndustryPage({ params }: Props) {
  const { slug } = await params
  const industry = getIndustry(slug)
  if (!industry) notFound()

  const { whatsappHref } = await getSiteSettings()
  const work = caseStudiesFor({ industry: industry.slug })

  const trail: Crumb[] = [
    { name: 'Home', href: '/' },
    { name: 'Industries', href: '/industries' },
    { name: industry.name, href: industry.href },
  ]

  return (
    <>
      <PageSchema name={industry.name} description={industry.hero.sub} trail={trail} />

      <PageHero
        headingId="industry-hero-heading"
        title={`${industry.hero.headline} ${industry.hero.accent}`}
        subtitle={industry.hero.sub}
        primaryCta={{ label: 'Start a Project', href: '/start-a-project' }}
        secondaryCta={{ label: 'See the work', href: `/work?industry=${industry.slug}` }}
        breadcrumb={<Breadcrumb trail={trail} />}
        // TODO(content): an industry photo, as `media`.
      />

      {industry.draft && (
        <div className="container">
          <PlaceholderNote>
            Draft copy for this industry page. Rewrite it in your clients&rsquo; own words before
            launch (src/config/catalog.ts → INDUSTRIES).
          </PlaceholderNote>
        </div>
      )}

      {/* Problems → services */}
      <section className="section-y" aria-labelledby="problems-heading">
        <div className="container">
          <div>
            <SectionHeading
              id="problems-heading"
              title="What we hear, and what fixes it"
              className="mb-10 sm:mb-14"
            />
            <ul className="border-b border-border">
              {industry.problems.map((p, i) => {
                const service = getService(p.service)
                if (!service) return null
                return (
                  <Reveal key={p.problem} delay={Math.min(i * 60, 300)}>
                    <li className="grid gap-2 border-t border-border py-5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8">
                      <p className="text-base font-semibold sm:text-lg">{p.problem}</p>
                      <Link
                        href={service.href}
                        className="group inline-flex items-center gap-1.5 text-base font-medium text-primary"
                      >
                        {service.name}
                        <ArrowRight
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  </Reveal>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Case studies */}
      <section className="bg-surface section-y" aria-labelledby="work-heading">
        <div className="container">
          <div>
            <SectionHeading
              id="work-heading"
              title={`Work in ${industry.name.split(' ')[0].toLowerCase()}`}
              className="mb-10 sm:mb-14"
            />
            {work.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {work.map((study) => (
                  <CaseStudyCard key={study.slug} study={study} />
                ))}
              </div>
            ) : (
              // TODO(content): tag case studies with this industry in catalog.ts.
              <PlaceholderNote>No case studies from this industry yet.</PlaceholderNote>
            )}
          </div>
        </div>
      </section>

      {/* Suggested bundle */}
      <section className="section-y" aria-labelledby="bundle-heading">
        <div className="container">
          <div>
            <SectionHeading
              id="bundle-heading"
              title={industry.bundle.name}
              className="mb-10 sm:mb-14"
            />
            <Reveal className={`p-5 sm:p-8 ${cardSurface}`}>
              <div className="flex flex-wrap items-center gap-3">
                {industry.bundle.services.map((s, i) => {
                  const service = getService(s)
                  if (!service) return null
                  const Icon = service.icon
                  return (
                    <React.Fragment key={s}>
                      {i > 0 && (
                        <Plus className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                      )}
                      <Link
                        href={service.href}
                        className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-base font-semibold ${cardSurface} ${cardHover}`}
                      >
                        <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                        {service.name}
                      </Link>
                    </React.Fragment>
                  )
                })}
              </div>
              <p className="mt-5 text-base text-muted-foreground">{industry.bundle.note}</p>
              <Link
                href="/start-a-project"
                className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 text-base font-semibold text-background"
              >
                Ask about this bundle <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source={`industry:${industry.slug}`} />
    </>
  )
}
