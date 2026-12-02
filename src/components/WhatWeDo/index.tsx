import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'

import { MONTHLY_SERVICES, PROJECT_SERVICES } from '@/config/catalog'
import { Reveal } from '@/components/Reveal'
import { PlaceholderMedia } from '@/components/Catalog/Placeholder'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { cardHover, cardSurface } from '@/components/Catalog/styles'
import { cn } from '@/utilities/ui'

/**
 * "What we do": the four project services as cards with a real piece of work
 * on each, then a slim row of the five monthly services.
 *
 * Thumbnails come from each service's `hero.media` in the catalogue, so the
 * card and the service page always show the same work. A service without one
 * shows a placeholder panel (TODO(content): Photo & Video needs a still).
 */
export const WhatWeDo: React.FC = () => (
  <section className="py-16 sm:py-20" aria-labelledby="what-we-do-heading">
    <div className="container">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <SectionHeading
            id="what-we-do-heading"
            eyebrow="What we do"
            title="Made to be"
            accent="noticed"
          />
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary"
          >
            All services <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          {PROJECT_SERVICES.map((service, i) => (
            <Reveal key={service.slug} delay={Math.min(i * 70, 280)} className="h-full">
              <Link
                href={service.href}
                className={cn('group flex h-full flex-col overflow-hidden', cardSurface, cardHover)}
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  {service.hero.media ? (
                    <Image
                      src={service.hero.media}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 36rem, (min-width: 640px) 50vw, 100vw"
                      className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <PlaceholderMedia
                      label={`${service.name} — work still placeholder`}
                      className="h-full w-full"
                    />
                  )}
                </div>
                <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
                  <span>
                    <span className="block text-lg font-semibold tracking-[-0.01em] sm:text-xl">
                      {service.name}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {service.outcome}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Also monthly */}
        <Reveal
          className={cn(
            'mt-4 flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-5 sm:px-5',
            cardSurface,
          )}
        >
          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Also monthly:
          </span>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {MONTHLY_SERVICES.map((s) => (
              <li key={s.slug}>
                <Link
                  href={s.href}
                  className="text-sm font-medium transition-colors hover:text-primary"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </div>
  </section>
)
