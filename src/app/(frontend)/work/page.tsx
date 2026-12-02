import type { Metadata } from 'next'
import React from 'react'

import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { LetsTalkSection } from '@/components/LetsTalk'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { WorkGrid } from '@/components/Catalog/WorkGrid'
import { PlaceholderNote } from '@/components/Catalog/Placeholder'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('work').catch(() => null)
  return generatePageMeta({
    slug: 'work',
    seoDoc,
    fallbackTitle: 'Our Work',
    fallbackDescription:
      'Websites, ecommerce systems, video, photography and branding for clients in Bangladesh and the UK.',
  })
}

export default async function WorkPage() {
  const { whatsappHref } = await getSiteSettings()

  return (
    <>
      <section className="pb-16 pt-16 sm:pb-24 sm:pt-24">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              as="h1"
              eyebrow="Our work"
              title="Proof,"
              accent="not promises."
              sub="Filter by what we made or who we made it for."
              className="mb-10"
            />
            {/* TODO(content): add photo, video and branding projects to CASE_STUDIES. */}
            <PlaceholderNote className="mb-8">
              Only live website projects are listed so far. Photo, video, branding and print
              projects still need adding.
            </PlaceholderNote>
            <WorkGrid />
          </div>
        </div>
      </section>

      <LetsTalkSection whatsappHref={whatsappHref} source="work" />
    </>
  )
}
