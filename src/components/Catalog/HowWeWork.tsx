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
  <section className="py-16 sm:py-20" aria-labelledby={id}>
    <div className="container">
      <div className="mx-auto w-full max-w-6xl">
        <SectionHeading
          id={id}
          eyebrow="How we work"
          title="Four steps,"
          accent="no surprises"
          className="mb-10"
        />

        <ol className="grid gap-px overflow-hidden rounded-2xl bg-border sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <Reveal key={step.title} delay={Math.min(i * 70, 280)} className="h-full">
              <li className="group flex h-full flex-col bg-background p-5 sm:p-6">
                <span className="font-mono text-sm tabular-nums text-muted-foreground/60 transition-colors duration-300 group-hover:text-primary">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-6 text-lg font-semibold tracking-[-0.01em]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            </Reveal>
          ))}
        </ol>

        <p className="mt-6 text-sm text-muted-foreground">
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
