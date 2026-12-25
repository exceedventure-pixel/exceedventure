import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { ProjectBriefForm } from '@/components/Catalog/ProjectBriefForm'

/**
 * The closing ask, with the short brief form and WhatsApp. Dark in both themes;
 * the form sits on its own card so it reads normally in either.
 */
export const LetsTalkSection: React.FC<{ whatsappHref?: string; source?: string }> = ({
  whatsappHref,
  source = 'final-cta',
}) => (
  <section className="section-y bg-black text-white" aria-labelledby="lets-talk-heading">
    <div className="container">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 id="lets-talk-heading" className="type-hero">
            Tell us what you need.
          </h2>
          <p className="type-lede mt-6 max-w-xl text-white/75">
            We will come back with a plan and a quote, usually within one business day.
          </p>
          <Link
            href="/start-a-project"
            className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-lg font-medium text-white underline-offset-4 hover:underline"
          >
            Send a full brief <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
        <div className="rounded-3xl bg-background p-6 text-foreground sm:p-10">
          <ProjectBriefForm variant="short" whatsappHref={whatsappHref} source={source} />
        </div>
      </div>
    </div>
  </section>
)
