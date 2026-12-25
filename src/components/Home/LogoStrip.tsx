import React from 'react'
import Link from 'next/link'

import { CLIENT_STUDIES } from '@/config/catalog'

/**
 * "Trusted by" — the client names, grayscale, linking to the Clients page.
 *
 * TODO(content): there are no client logo files in the repo yet. Drop them in
 * public/assets/clients/ and swap each wordmark below for an <Image> with
 * `grayscale opacity-60 hover:grayscale-0 hover:opacity-100`.
 */
export const LogoStrip: React.FC = () => (
  <section aria-labelledby="trusted-heading" className="border-y border-border py-8 sm:py-10">
    <div className="container">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 sm:flex-row sm:gap-10">
        <h2
          id="trusted-heading"
          className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground"
        >
          Trusted by
        </h2>
        <Link
          href="/about/clients"
          className="flex flex-1 flex-wrap items-center justify-center gap-x-8 gap-y-4 grayscale sm:justify-between"
          aria-label="Our clients"
        >
          {CLIENT_STUDIES.map((c) => (
            <span
              key={c.slug}
              className="text-base font-bold tracking-tight text-foreground/40 transition-colors hover:text-foreground/80 sm:text-lg"
            >
              {c.client}
            </span>
          ))}
        </Link>
      </div>
    </div>
  </section>
)
