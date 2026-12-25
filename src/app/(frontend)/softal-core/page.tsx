import type { Metadata } from 'next'
import React from 'react'

import { getDivision } from '@/config/divisions'
import { generatePageMeta } from '@/utilities/generateMeta'
import { DivisionPage } from '@/components/Division/DivisionPage'
import { OpenCommerceSection } from '@/components/Home/OpenCommerceSection'
import { WebsiteShowcaseSection } from '@/components/WebsiteShowcase'
import { CLIENT_SITES } from '@/components/WebsiteShowcase/clientSites'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = getDivision('softal-core')
  return generatePageMeta({
    slug: 'softal-core',
    title: seo.title,
    description: seo.description,
  })
}

export default function SoftalCorePage() {
  return (
    <DivisionPage slug="softal-core" showWork={false}>
      <WebsiteShowcaseSection items={CLIENT_SITES} />
      <OpenCommerceSection />
    </DivisionPage>
  )
}
