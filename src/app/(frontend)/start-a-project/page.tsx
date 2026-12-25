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
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
          <div>
            <h1 className="type-headline">
              Tell us what you need. We&rsquo;ll take it from there.
            </h1>
            <p className="type-lede mt-5 max-w-xl text-muted-foreground">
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

          <div className="rounded-3xl bg-surface p-5 sm:p-7">
            <ProjectBriefForm variant="full" whatsappHref={whatsappHref} source="start-a-project" />
          </div>
        </div>
      </div>
    </section>
  )
}
