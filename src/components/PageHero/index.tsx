import React from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/utilities/ui'
import { largeButton, outlineButton, tealButton } from '@/utilities/ctaStyles'

export type HeroCta = { label: string; href: string }

interface PageHeroProps {
  title: React.ReactNode
  subtitle?: React.ReactNode
  /** Extra content under the actions. */
  children?: React.ReactNode
  /**
   * `compact` is for the pages where a full screen and a "Start a Project"
   * button would be wrong: the privacy policy, the terms, the FAQs.
   */
  variant?: 'full' | 'compact'
  /** Shown above the title, e.g. a division's logo. */
  logo?: React.ReactNode
  breadcrumb?: React.ReactNode
  primaryCta?: HeroCta
  secondaryCta?: HeroCta
  /** A wide picture under the words. Without one, the words fill the screen. */
  media?: string | null
  /** The H1's id, for the section's `aria-labelledby`. */
  headingId?: string
}

/**
 * The hero for every page but the home page: one headline, one sentence, two
 * actions, and the work itself when there is a picture of it.
 *
 * A server component with no `Reveal`: the H1 is the largest thing on the page
 * and must paint without waiting for JavaScript.
 */
export const PageHero: React.FC<PageHeroProps> = ({
  title,
  subtitle,
  children,
  variant = 'full',
  logo,
  breadcrumb,
  primaryCta = { label: 'Start a Project', href: '/start-a-project' },
  secondaryCta,
  media,
  headingId = 'page-hero-heading',
}) => {
  const full = variant === 'full'

  return (
    <section
      aria-labelledby={headingId}
      // The header stays transparent while this is behind it.
      data-header-transparent=""
      className={cn(
        'relative -mt-[var(--header-h)] flex flex-col pt-[var(--header-h)]',
        full && !media && 'min-h-svh',
      )}
    >
      {breadcrumb && <div className="pt-4">{breadcrumb}</div>}

      <div
        className={cn(
          'container flex flex-1 flex-col items-center justify-center text-center',
          full ? 'py-16 sm:py-24' : 'pb-12 pt-20 sm:pb-16 sm:pt-28',
        )}
      >
        {logo && <div className="mb-10 sm:mb-12">{logo}</div>}
        <h1 id={headingId} className="type-hero max-w-6xl">
          {title}
        </h1>
        {subtitle && (
          <p className="type-lede mt-6 max-w-3xl text-muted-foreground sm:mt-8">{subtitle}</p>
        )}
        {full && (
          <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:mt-11 sm:w-auto sm:flex-row sm:gap-4">
            <Link href={primaryCta.href} className={cn(tealButton, largeButton)}>
              {primaryCta.label}
            </Link>
            {secondaryCta && (
              <Link href={secondaryCta.href} className={cn(outlineButton, largeButton)}>
                {secondaryCta.label}
              </Link>
            )}
          </div>
        )}
        {children}
      </div>

      {media && (
        <div className="container">
          {/* Set into a tinted panel, so a white screenshot still has an edge. */}
          <div className="overflow-hidden rounded-3xl bg-brand-teal/15 px-[5%] pt-[5%]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-t-2xl bg-background shadow-2xl shadow-black/15 sm:aspect-[16/8]">
              <Image
                src={media}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 80vw, 90vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
