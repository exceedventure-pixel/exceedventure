import React from 'react'
import Link from 'next/link'

import { cn } from '@/utilities/ui'
import { DIVISIONS, getDivision, type DivisionSlug } from '@/config/divisions'
import { tilesFor } from '@/config/work'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { Breadcrumb, type Crumb } from '@/components/Catalog/Breadcrumb'
import { PageSchema } from '@/components/Catalog/PageSchema'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { ServiceCards } from '@/components/Catalog/ServiceCards'
import { WorkTiles } from '@/components/Catalog/WorkTiles'
import { cardHover, cardSurface } from '@/components/Catalog/styles'
import { PageHero } from '@/components/PageHero'
import { LetsTalkSection } from '@/components/LetsTalk'
import { ThemedLogo } from './DivisionLogo'

/**
 * One template for the three division pages: who they are, what they do, what
 * they have made. `children` is the part only that division has (live client
 * sites, the showreel). Content is in src/config/divisions.ts.
 */
export const DivisionPage: React.FC<{
  slug: DivisionSlug
  /** Off when `children` already shows the division's work. */
  showWork?: boolean
  children?: React.ReactNode
}> = async ({ slug, showWork = true, children }) => {
  const division = getDivision(slug)
  const { whatsappHref } = await getSiteSettings()

  const trail: Crumb[] = [
    { name: 'Home', href: '/' },
    { name: division.name, href: division.href },
  ]

  return (
    <>
      <PageSchema name={division.name} description={division.seo.description} trail={trail} />

      <PageHero
        logo={
          <ThemedLogo name={division.name} logo={division.logo} className="mx-auto h-14 sm:h-20" />
        }
        title={`${division.hero.headline} ${division.hero.accent}`}
        subtitle={division.hero.sub}
        breadcrumb={<Breadcrumb trail={trail} />}
        secondaryCta={{ label: 'See our work', href: '/work' }}
      />

      <section className="section-y bg-surface" aria-labelledby="division-services">
        <div className="container">
          <SectionHeading
            id="division-services"
            title={`What ${division.name} does`}
            className="mb-10 sm:mb-14"
          />
          <ServiceCards slugs={division.services} />
        </div>
      </section>

      {showWork && (
        <section className="section-y" aria-labelledby="division-work">
          <div className="container">
            <SectionHeading
              id="division-work"
              title="A look at what we make"
              className="mb-10 sm:mb-14"
            />
            <WorkTiles tiles={tilesFor(slug)} layout="grid" />
          </div>
        </section>
      )}

      {children}

      <section className="section-y" aria-labelledby="other-divisions">
        <div className="container">
          <SectionHeading
            id="other-divisions"
            title="Also part of Exceed Venture"
            className="mb-10 sm:mb-14"
          />
          <div className="grid gap-3 sm:gap-5 md:grid-cols-2">
            {DIVISIONS.filter((d) => d.slug !== slug).map((d) => (
              <Link
                key={d.slug}
                href={d.href}
                className={cn('flex flex-col p-7 sm:p-10 lg:p-12', cardSurface, cardHover)}
              >
                <ThemedLogo name={d.name} logo={d.logo} className="h-10 self-start sm:h-12" />
                <span className="type-title mt-10">{d.field}</span>
                <span className="mt-2 text-lg leading-relaxed text-muted-foreground">{d.line}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source={`division:${slug}`} />
    </>
  )
}
