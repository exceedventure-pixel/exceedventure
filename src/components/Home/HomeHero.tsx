import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { cn } from '@/utilities/ui'
import { SHOWREEL } from '@/config/catalog'
import { outlineButton, tealButton } from '@/utilities/ctaStyles'

/**
 * Home hero: the headline over a muted, looping showreel.
 *
 * The video plays from `md` up; phones get the poster as a still, which saves
 * them the download. A wash in the page's own background colour sits over the
 * footage so the type reads in either theme.
 *
 * Server component, no `Reveal`: the H1 is the LCP element and must paint
 * without waiting for JavaScript.
 *
 * TODO(content): set SHOWREEL.video and SHOWREEL.poster in src/config/catalog.ts.
 */
export const HomeHero: React.FC = () => (
  <section
    aria-labelledby="home-hero-heading"
    data-header-transparent=""
    className="relative -mt-[var(--header-h)] flex min-h-svh flex-col justify-center overflow-hidden pb-20 pt-[var(--header-h)]"
  >
    {/* ── Background: showreel, poster, or placeholder ── */}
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
      {!SHOWREEL.video && !SHOWREEL.poster && (
        <>
          <div className="absolute inset-0 bg-muted/40 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:3rem_3rem] opacity-40" />
          <div className="absolute right-[-5%] top-[-10%] h-125 w-125 rounded-full bg-brand-teal/15 blur-[110px]" />
          <div className="absolute bottom-[-10%] left-[-5%] h-100 w-100 rounded-full bg-secondary/10 blur-[110px]" />
        </>
      )}
      {/* Wash, so the words always win over the footage. */}
      <div className="absolute inset-0 bg-linear-to-b from-background/85 via-background/55 to-background" />
    </div>

    {!SHOWREEL.video && (
      <span className="absolute bottom-6 right-6 z-10 rounded-full border border-dashed border-amber-500/60 bg-background/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300">
        Showreel video placeholder
      </span>
    )}

    <div className="container">
      <div className="mx-auto w-full max-w-6xl">
        <h1
          id="home-hero-heading"
          className="max-w-4xl text-balance font-bold leading-[0.98] tracking-[-0.035em]"
          style={{ fontSize: 'clamp(2.75rem, 7.2vw, 6.5rem)' }}
        >
          We make brands look <span className="text-brand-teal-text">serious.</span>
        </h1>

        <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg lg:text-xl">
          Video, photography, branding and websites for developers, NGOs, hotels and growing brands
          in Bangladesh and the UK. Plus ecommerce systems that run the shop floor.
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href="/start-a-project" className={cn(tealButton, 'px-7 py-3.5 text-base')}>
            Start a Project <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/work"
            className={cn(outlineButton, 'bg-background/60 px-7 py-3.5 text-base backdrop-blur-sm')}
          >
            View Our Work
          </Link>
        </div>
      </div>
    </div>
  </section>
)
