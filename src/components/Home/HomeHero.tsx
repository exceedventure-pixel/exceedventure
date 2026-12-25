import React from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/utilities/ui'
import { CLIENT_STUDIES, SHOWREEL } from '@/config/catalog'
import { largeButton, outlineButton, tealButton } from '@/utilities/ctaStyles'

/**
 * Home hero: one full screen that says what the company does, with the names of
 * the companies it has done it for along the foot.
 *
 * The showreel plays behind it from `md` up once there is one; phones get the
 * poster as a still. Server component, no `Reveal`: the H1 is the LCP element
 * and must paint without waiting for JavaScript.
 *
 * TODO(content): SHOWREEL.video and SHOWREEL.poster in src/config/catalog.ts,
 * and client logo files to replace the names.
 */
export const HomeHero: React.FC = () => (
  <section
    aria-labelledby="home-hero-heading"
    data-header-transparent=""
    className="relative isolate -mt-[var(--header-h)] flex min-h-svh flex-col overflow-hidden pt-[var(--header-h)]"
  >
    {(SHOWREEL.video || SHOWREEL.poster) && (
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {SHOWREEL.poster && (
          <Image
            src={SHOWREEL.poster}
            alt=""
            fill
            priority
            sizes="100vw"
            className={cn('object-cover', SHOWREEL.video && 'md:hidden')}
          />
        )}
        {SHOWREEL.video && (
          <video
            className="absolute inset-0 hidden h-full w-full object-cover md:block"
            src={SHOWREEL.video}
            poster={SHOWREEL.poster ?? undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        )}
        <div className="absolute inset-0 bg-background/75" />
      </div>
    )}

    <div className="container flex flex-1 flex-col items-center justify-center py-14 text-center">
      <h1 id="home-hero-heading" className="type-display max-w-[15ch]">
        Web systems, media and branding. <span className="text-brand-teal-text">One company.</span>
      </h1>
      <p className="type-lede mt-7 max-w-3xl text-muted-foreground sm:mt-9">
        Exceed Venture works with businesses in Bangladesh and the UK.
      </p>
      <div className="mt-9 flex w-full flex-col gap-3 sm:mt-11 sm:w-auto sm:flex-row sm:gap-4">
        <Link href="/start-a-project" className={cn(tealButton, largeButton)}>
          Start a Project
        </Link>
        <Link href="/work" className={cn(outlineButton, largeButton)}>
          See our work
        </Link>
      </div>
    </div>

    <div className="container pb-8 sm:pb-12">
      <h2 className="text-center text-base text-muted-foreground">Companies we work with</h2>
      <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 sm:gap-x-12">
        {CLIENT_STUDIES.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/work/${c.slug}`}
              className="inline-flex min-h-11 items-center text-base font-semibold tracking-tight text-foreground/65 transition-colors hover:text-foreground sm:text-xl"
            >
              {c.client}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
)
