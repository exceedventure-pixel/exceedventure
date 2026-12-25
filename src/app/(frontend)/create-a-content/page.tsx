import type { Metadata } from 'next'
import React from 'react'

import { getDivision } from '@/config/divisions'
import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { DivisionPage } from '@/components/Division/DivisionPage'
import { ShowreelSection } from '@/components/Home/ShowreelSection'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('create-a-content').catch(() => null)
  const { seo } = getDivision('create-a-content')
  return generatePageMeta({
    slug: 'create-a-content',
    seoDoc,
    fallbackTitle: seo.title,
    fallbackDescription: seo.description,
  })
}

export default function CreateAContentPage() {
  return (
    <DivisionPage slug="create-a-content">
      <ShowreelSection />
    </DivisionPage>
  )
}
