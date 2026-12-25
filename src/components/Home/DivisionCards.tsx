import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { DIVISIONS } from '@/config/divisions'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { ThemedLogo } from '@/components/Division/DivisionLogo'

/**
 * The three divisions, one full-width row each. No service lists here: those
 * live on each division's page.
 */
export const DivisionCards: React.FC = () => (
  <section className="section-y" aria-labelledby="divisions-heading">
    <div className="container">
      <SectionHeading
        id="divisions-heading"
        title="Three divisions, one point of contact"
        className="mb-12 sm:mb-20"
      />
      <ul className="border-b border-border">
        {DIVISIONS.map((d) => (
          <li key={d.slug} className="border-t border-border">
            <Link
              href={d.href}
              className="group grid gap-x-10 gap-y-6 py-10 sm:py-14 lg:grid-cols-[minmax(12rem,1fr)_2.6fr_auto] lg:items-center lg:py-20"
            >
              <ThemedLogo name={d.name} logo={d.logo} className="h-12 sm:h-14" />
              <span>
                <span className="type-headline block transition-colors group-hover:text-primary">
                  {d.field}
                </span>
                <span className="type-lede mt-3 block max-w-3xl text-muted-foreground">
                  {d.line}
                </span>
              </span>
              <span className="flex h-13 w-13 items-center justify-center rounded-full bg-surface transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowRight className="h-6 w-6" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
)
