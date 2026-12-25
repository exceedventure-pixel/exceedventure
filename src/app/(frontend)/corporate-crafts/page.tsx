import type { Metadata } from 'next'
import React from 'react'

import { getDivision } from '@/config/divisions'
import { generatePageMeta } from '@/utilities/generateMeta'
import { DivisionPage } from '@/components/Division/DivisionPage'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = getDivision('corporate-crafts')
  return generatePageMeta({
    slug: 'corporate-crafts',
    title: seo.title,
    description: seo.description,
  })
}

export default function CorporateCraftsPage() {
  return <DivisionPage slug="corporate-crafts" />
}
