import type { SiteConfig } from '@/config/site'

// ─── Types ─────────────────────────────────────────────────────────────────

type WithContext<T> = T & { '@context': 'https://schema.org'; '@type': string }

type OrgSchema = WithContext<{
  name: string
  url: string
  logo?: string
  description?: string
  foundingDate?: string
  legalName?: string
  contactPoint?: { '@type': 'ContactPoint'; email?: string; telephone?: string }
  sameAs?: string[]
}>

type WebSiteSchema = WithContext<{
  name: string
  url: string
  description?: string
}>

type WebPageSchema = WithContext<{
  name: string
  description?: string
  url: string
  image?: string
  isPartOf?: { '@type': 'WebSite'; url: string }
}>

type BreadcrumbSchema = WithContext<{
  itemListElement: {
    '@type': 'ListItem'
    position: number
    name: string
    item: string
  }[]
}>

// ─── Schemas ───────────────────────────────────────────────────────────────

export function organizationSchema(config: SiteConfig): OrgSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: config.name,
    legalName: config.org.legalName || config.name,
    url: config.url,
    description: config.description,
    foundingDate: String(config.org.foundingYear),
    contactPoint: {
      '@type': 'ContactPoint',
      email: config.contact.email,
      telephone: config.contact.phone,
    },
    sameAs: config.social.map((s) => s.href).filter(Boolean),
  }
}

export function websiteSchema(config: SiteConfig): WebSiteSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: config.name,
    url: config.url,
    description: config.description,
  }
}

export function webPageSchema(args: {
  name: string
  description?: string
  url: string
  image?: string
  siteUrl?: string
  type?: string
}): WebPageSchema {
  return {
    '@context': 'https://schema.org',
    '@type': args.type ?? 'WebPage',
    name: args.name,
    description: args.description,
    url: args.url,
    image: args.image,
    ...(args.siteUrl ? { isPartOf: { '@type': 'WebSite', url: args.siteUrl } } : {}),
  }
}

export function servicePageSchema(args: {
  name: string
  description?: string
  url: string
  providerName: string
  siteUrl: string
  /** e.g. 'Worldwide' or 'United Kingdom' — from siteConfig.org.areaServed. */
  areaServed?: string
  /** The parent category this service sits under, from the breadcrumb trail. */
  serviceType?: string
  /**
   * The deliverables listed in the hero. Emitted as an OfferCatalog so the
   * specifics of the service are machine-readable, not just the page title.
   */
  offers?: string[]
}): WithContext<Record<string, unknown>> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: args.name,
    description: args.description,
    url: args.url,
    ...(args.serviceType ? { serviceType: args.serviceType } : {}),
    ...(args.areaServed
      ? { areaServed: { '@type': 'AdministrativeArea', name: args.areaServed } }
      : {}),
    provider: {
      '@type': 'Organization',
      name: args.providerName,
      url: args.siteUrl,
    },
    ...(args.offers?.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: args.name,
            itemListElement: args.offers.map((offer) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: offer },
            })),
          },
        }
      : {}),
  }
}

export function breadcrumbSchema(items: { name: string; href: string }[]): BreadcrumbSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.href,
    })),
  }
}

// Convenience: serialize to the string used in <script> tags
export function jsonLdScript(schema: object): string {
  return JSON.stringify(schema)
}
