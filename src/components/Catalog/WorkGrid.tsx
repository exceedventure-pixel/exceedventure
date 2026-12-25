'use client'

import React, { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

import { cn } from '@/utilities/ui'
import {
  CASE_STUDIES,
  LIVE_INDUSTRIES,
  SERVICES,
  type IndustrySlug,
  type ServiceSlug,
} from '@/config/catalog'
import { CaseStudyCard } from './CaseStudyCard'
import { PlaceholderNote } from './Placeholder'

const chip = (active: boolean) =>
  cn(
    'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
    active
      ? 'border-foreground bg-foreground text-background'
      : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground',
  )

/**
 * The portfolio, filterable by service and by industry.
 *
 * Filters are client state, seeded once from `?service=` / `?industry=` so the
 * service and industry pages can deep-link here. The query string is read in a
 * Suspense boundary, so the page stays static: the fallback is the unfiltered
 * grid, which is also what crawlers and no-JS visitors get.
 */
export const WorkGrid: React.FC = () => (
  <Suspense fallback={<Grid initialService={null} initialIndustry={null} />}>
    <GridWithParams />
  </Suspense>
)

const GridWithParams: React.FC = () => {
  const params = useSearchParams()
  const s = params.get('service')
  const i = params.get('industry')
  return (
    <Grid
      initialService={SERVICES.find((x) => x.slug === s)?.slug ?? null}
      initialIndustry={LIVE_INDUSTRIES.find((x) => x.slug === i)?.slug ?? null}
    />
  )
}

const Grid: React.FC<{
  initialService: ServiceSlug | null
  initialIndustry: IndustrySlug | null
}> = ({ initialService, initialIndustry }) => {
  const [service, setService] = useState<ServiceSlug | null>(initialService)
  const [industry, setIndustry] = useState<IndustrySlug | null>(initialIndustry)

  // Keep the URL shareable without adding history entries.
  useEffect(() => {
    const params = new URLSearchParams()
    if (service) params.set('service', service)
    if (industry) params.set('industry', industry)
    const qs = params.toString()
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
  }, [service, industry])

  const list = CASE_STUDIES.filter(
    (c) =>
      (!service || c.services.includes(service)) && (!industry || c.industries.includes(industry)),
  )

  return (
    <div>
      <div className="space-y-3">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by service"
        >
          <span className="mr-2 w-20 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Service
          </span>
          <button type="button" className={chip(!service)} onClick={() => setService(null)}>
            All
          </button>
          {SERVICES.map((s) => (
            <button
              key={s.slug}
              type="button"
              aria-pressed={service === s.slug}
              className={chip(service === s.slug)}
              onClick={() => setService(service === s.slug ? null : s.slug)}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by industry"
        >
          <span className="mr-2 w-20 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Industry
          </span>
          <button type="button" className={chip(!industry)} onClick={() => setIndustry(null)}>
            All
          </button>
          {LIVE_INDUSTRIES.map((i) => (
            <button
              key={i.slug}
              type="button"
              aria-pressed={industry === i.slug}
              className={chip(industry === i.slug)}
              onClick={() => setIndustry(industry === i.slug ? null : i.slug)}
            >
              {i.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {list.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((study) => (
              <CaseStudyCard key={study.slug} study={study} />
            ))}
          </div>
        ) : (
          <PlaceholderNote>
            Nothing matches this filter yet. Case studies are added in src/config/catalog.ts.
          </PlaceholderNote>
        )}
      </div>
    </div>
  )
}
