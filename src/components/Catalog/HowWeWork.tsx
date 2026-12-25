import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { Reveal } from '@/components/Reveal'
import { SectionHeading } from './SectionHeading'

const STEPS: { title: string; body: string }[] = [
  {
    title: 'Brief',
    body: 'Tell us what you need, who it is for and when. A short call or a form is enough.',
  },
  {
    title: 'Plan & quote',
    body: 'We come back with a plan, a timeline and a fixed quote before anything starts.',
  },
  {
    title: 'Produce',
    body: 'We shoot, design and build, with check-ins at the points that matter.',
  },
  {
    title: 'Deliver & support',
    body: 'Files, sites and systems handed over, with support after launch.',
  },
]

/** The four steps, as a numbered sheet. Used on the home and About pages. */
export const HowWeWork: React.FC<{ id?: string }> = ({ id = 'how-we-work-heading' }) => (
  <section className="section-y" aria-labelledby={id}>
    <div className="container">
      <div>
        <SectionHeading id={id} title="Four steps, no surprises" className="mb-10 sm:mb-14" />

        <ol className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={Math.min(i * 70, 280)}>
                <span className="type-headline text-primary">{i + 1}</span>
                <h3 className="type-title mt-4">{step.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{step.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>

        <p className="mt-14 max-w-3xl text-lg text-muted-foreground">
          Project clients can carry on with a monthly package for social media, content, ads,
          assistants or website care.{' '}
          <Link
            href="/packages"
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            See packages <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </p>
      </div>
    </div>
  </section>
)
