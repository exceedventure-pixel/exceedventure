import type { Metadata } from 'next'
import React from 'react'

import { getDivision } from '@/config/divisions'
import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { DivisionPage } from '@/components/Division/DivisionPage'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('corporate-crafts').catch(() => null)
  const { seo } = getDivision('corporate-crafts')
  return generatePageMeta({
    slug: 'corporate-crafts',
    seoDoc,
    fallbackTitle: seo.title,
    fallbackDescription: seo.description,
  })
}

export default function CorporateCraftsPage() {
  return <DivisionPage slug="corporate-crafts" />
}
