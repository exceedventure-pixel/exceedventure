import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { KineticGrid } from '@/components/ui/kinetic-grid'
import { ProjectBriefForm } from '@/components/Catalog/ProjectBriefForm'

/**
 * The closing ask: "Let's talk", with the short brief form and WhatsApp.
 *
 * The only full-bleed dark band on a page and the only place the type gets
 * this big. Dark in both themes — the grid draws light lines on a near-black
 * field. The form sits on its own card so it reads normally in either theme.
 */
export const LetsTalkSection: React.FC<{ whatsappHref?: string; source?: string }> = ({
  whatsappHref,
  source = 'final-cta',
}) => (
  <KineticGrid theme="brand" className="flex items-center py-20 text-white sm:py-28">
    {/* The grid reacts to the pointer across the whole band, so only the
        interactive parts opt back in to pointer events. */}
    <div className="pointer-events-none container relative">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div>
          <span className="inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
            Have something in mind?
          </span>
          <h2
            className="mt-6 font-black uppercase leading-[0.86] tracking-[-0.04em]"
            style={{ fontSize: 'clamp(3.25rem, 9vw, 8.5rem)' }}
          >
            Let&rsquo;s talk
          </h2>
          <p className="mt-6 max-w-md text-pretty text-base leading-relaxed text-white/60 sm:text-lg">
            Tell us what you need and roughly when. We will come back with a plan and a quote,
            usually within one business day.
          </p>
          <Link
            href="/start-a-project"
            className="group pointer-events-auto mt-6 inline-flex min-h-11 items-center gap-1.5 py-3 text-base font-medium text-white/70 transition-colors hover:text-white"
          >
            Prefer the full brief?
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="pointer-events-auto rounded-2xl bg-background p-5 text-foreground shadow-2xl shadow-black/40 sm:p-6">
          <ProjectBriefForm variant="short" whatsappHref={whatsappHref} source={source} />
        </div>
      </div>
    </div>
  </KineticGrid>
)
