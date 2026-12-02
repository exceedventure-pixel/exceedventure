import React from 'react'
import siteConfig from '@/config/site'
import { getServerSideURL } from '@/utilities/getURL'
import {
  breadcrumbSchema,
  jsonLdScript,
  servicePageSchema,
  webPageSchema,
} from '@/utilities/jsonld'
import type { Crumb } from './Breadcrumb'

/** WebPage + BreadcrumbList (+ Service when `service` is set) JSON-LD. */
export const PageSchema: React.FC<{
  name: string
  description?: string
  trail: Crumb[]
  service?: { offers: string[]; serviceType?: string }
}> = ({ name, description, trail, service }) => {
  const siteUrl = getServerSideURL()
  const url = `${siteUrl}${trail[trail.length - 1]?.href ?? ''}`

  const schemas: object[] = [webPageSchema({ name, description, url, siteUrl })]
  if (service) {
    schemas.push(
      servicePageSchema({
        name,
        description,
        url,
        siteUrl,
        providerName: siteConfig.org.legalName,
        areaServed: siteConfig.org.areaServed,
        serviceType: service.serviceType,
        offers: service.offers,
      }),
    )
  }
  schemas.push(
    breadcrumbSchema(
      trail.map((c) => ({ name: c.name, href: `${siteUrl}${c.href === '/' ? '' : c.href}` })),
    ),
  )

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdScript(schemas) }}
    />
  )
}
