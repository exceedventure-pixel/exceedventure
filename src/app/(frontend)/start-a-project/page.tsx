import type { Metadata } from 'next'
import React from 'react'

import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { ProjectBriefForm } from '@/components/Catalog/ProjectBriefForm'
import { PlaceholderNote } from '@/components/Catalog/Placeholder'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('start-a-project').catch(() => null)
  return generatePageMeta({
    slug: 'start-a-project',
    seoDoc,
    fallbackTitle: 'Start a Project',
    fallbackDescription:
      'Send a short brief and get a plan and a quote, usually within one business day.',
  })
}

export default async function StartAProjectPage() {
  const { whatsappHref } = await getSiteSettings()

  return (
    <section
      data-header-transparent=""
      className="relative -mt-[var(--header-h)] overflow-hidden pb-16 pt-[calc(var(--header-h)+3rem)] sm:pb-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-full w-full max-w-7xl -translate-x-1/2 [mask-image:linear-gradient(to_bottom,#000_0%,#000_62%,transparent_100%)]"
      >
        <div className="absolute left-1/4 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-10 right-1/4 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />
      </div>

      <div className="container">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              Start a Project
            </p>
            <h1 className="mt-2 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
              Tell us what you need.{' '}
              <span className="text-brand-teal-text">We&rsquo;ll take it from there.</span>
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              A short brief is enough. We will come back with a plan and a quote, usually within one
              business day. Prefer to talk? Message us on WhatsApp.
            </p>
            {!whatsappHref && (
              // TODO(content): set the WhatsApp number in Admin → Site Settings.
              <PlaceholderNote className="mt-6 max-w-md">
                WhatsApp button appears once a number is set in Site Settings.
              </PlaceholderNote>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
            <ProjectBriefForm variant="full" whatsappHref={whatsappHref} source="start-a-project" />
          </div>
        </div>
      </div>
    </section>
  )
}
