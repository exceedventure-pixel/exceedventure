import React from 'react'

import type { Testimonial } from '@/components/Testimonials/types'
import { Reveal } from '@/components/Reveal'
import { SectionHeading } from '@/components/Catalog/SectionHeading'

const panel = 'flex min-h-64 flex-col rounded-3xl bg-background p-7 sm:p-10'

/**
 * Testimonials. Real ones come from the Testimonials collection in the admin;
 * until there are three, the remaining slots render as visible placeholders.
 * TODO(content): collect and publish real client testimonials.
 */
export const TestimonialSlots: React.FC<{ items: Testimonial[] }> = ({ items }) => {
  const real = items.slice(0, 3)
  const empty = Math.max(0, 3 - real.length)

  return (
    <section className="section-y bg-surface" aria-labelledby="testimonials-heading">
      <div className="container">
        <SectionHeading
          id="testimonials-heading"
          title="What clients say"
          className="mb-10 sm:mb-14"
        />
        <div className="grid gap-3 sm:gap-5 lg:grid-cols-3">
          {real.map((t, i) => (
            <Reveal key={t.id} delay={i * 70} className={panel}>
              <blockquote className="flex-1 text-xl leading-relaxed">{t.quote}</blockquote>
              <p className="mt-8 text-lg font-semibold">{t.name}</p>
              {t.role && <p className="text-base text-muted-foreground">{t.role}</p>}
            </Reveal>
          ))}
          {Array.from({ length: empty }).map((_, i) => (
            <div
              key={`slot-${i}`}
              className={`${panel} items-center justify-center text-center text-base text-muted-foreground`}
            >
              <p>Testimonial to be added</p>
              <p className="mt-1 text-sm">Admin → Testimonials</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
