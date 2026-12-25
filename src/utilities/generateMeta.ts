import type { Metadata } from 'next'
import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'
import siteConfig from '@/config/site'

/**
 * The title, description, canonical link and share card of one page.
 *
 * Each page states its own wording here, next to the content it describes.
 */
export const generatePageMeta = ({
  slug,
  title,
  description = siteConfig.seo.defaultDescription,
  noindex = false,
}: {
  /** The path without its leading slash, or `/` for the home page. */
  slug: string
  /** Without the brand: "| Exceed Venture" is added here. */
  title: string
  description?: string
  /** Keep the page out of search results while still letting links be followed. */
  noindex?: boolean
}): Metadata => {
  const serverUrl = getServerSideURL()
  const url = slug === '/' ? serverUrl : `${serverUrl}/${slug}`
  const fullTitle = siteConfig.seo.titleTemplate.replace('%s', title)
  const robots = { index: !noindex, follow: true }

  return {
    // Absolute, or the root layout's own template would add the brand again.
    title: { absolute: fullTitle },
    description,
    robots: { ...robots, googleBot: robots },
    alternates: { canonical: url },
    openGraph: mergeOpenGraph({
      title: fullTitle,
      description,
      url,
      images: [{ url: serverUrl + siteConfig.seo.defaultOgImage }],
    }),
  }
}
