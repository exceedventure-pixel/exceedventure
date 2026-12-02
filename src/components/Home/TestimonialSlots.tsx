import React from 'react'
import { Quote } from 'lucide-react'

import type { Testimonial } from '@/components/Testimonials/types'
import { Reveal } from '@/components/Reveal'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { cardSurface } from '@/components/Catalog/styles'
import { cn } from '@/utilities/ui'

/**
 * Testimonials. Real ones come from the Testimonials collection in the admin;
 * until there are three, the remaining slots render as visible placeholders.
 * TODO(content): collect and publish real client testimonials.
 */
export const TestimonialSlots: React.FC<{ items: Testimonial[] }> = ({ items }) => {
  const real = items.slice(0, 3)
  const empty = Math.max(0, 3 - real.length)

  return (
    <section className="bg-muted/30 py-16 sm:py-20" aria-labelledby="testimonials-heading">
      <div className="container">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            id="testimonials-heading"
            eyebrow="Clients"
            title="In their"
            accent="words"
            className="mb-8"
          />
          <div className="grid gap-4 md:grid-cols-3">
            {real.map((t, i) => (
              <Reveal key={t.id} delay={i * 70} className={cn('flex flex-col p-6', cardSurface)}>
                <Quote className="h-5 w-5 text-primary" aria-hidden="true" />
                <p className="mt-4 flex-1 text-base leading-relaxed">{t.quote}</p>
                <p className="mt-6 text-sm font-semibold">{t.name}</p>
                {t.role && <p className="text-xs text-muted-foreground">{t.role}</p>}
              </Reveal>
            ))}
            {Array.from({ length: empty }).map((_, i) => (
              <div
                key={`slot-${i}`}
                className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-amber-500/50 bg-amber-500/5 p-6 text-center"
              >
                <Quote className="h-5 w-5 text-amber-600/70" aria-hidden="true" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300">
                  Testimonial placeholder
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Add in Admin → Testimonials</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
