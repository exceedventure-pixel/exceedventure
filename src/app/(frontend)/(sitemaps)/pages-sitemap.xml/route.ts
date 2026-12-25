import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import siteConfig from '@/config/site'
import { CASE_STUDIES, LIVE_INDUSTRIES, SERVICES } from '@/config/catalog'
import { DIVISIONS, OPEN_COMMERCE } from '@/config/divisions'

const SITE_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || siteConfig.url

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const dateFallback = new Date().toISOString()

    // Query page-seo records for accurate lastmod dates
    const seoRecords = await payload.find({
      collection: 'page-seo',
      overrideAccess: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      select: { pageSlug: true, updatedAt: true },
    })

    const lastmodBySlug: Record<string, string> = {}
    for (const doc of seoRecords.docs) {
      if (doc.pageSlug) lastmodBySlug[doc.pageSlug] = doc.updatedAt || dateFallback
    }

    type Changefreq = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
    type Entry = { slug: string; priority: number; changefreq: Changefreq }

    /**
     * Service, industry and case-study URLs come from the catalogue, so a page
     * can never exist without being in the sitemap or vice versa.
     */
    const catalogEntries: Entry[] = [
      ...[...DIVISIONS, OPEN_COMMERCE].map((d) => ({
        slug: d.href.slice(1),
        priority: 0.9,
        changefreq: 'monthly' as const,
      })),
      ...SERVICES.map((s) => ({
        slug: s.href.slice(1),
        priority: 0.9,
        changefreq: 'monthly' as const,
      })),
      ...LIVE_INDUSTRIES.map((i) => ({
        slug: i.href.slice(1),
        priority: 0.8,
        changefreq: 'monthly' as const,
      })),
      ...CASE_STUDIES.map((c) => ({
        slug: `work/${c.slug}`,
        priority: 0.6,
        changefreq: 'monthly' as const,
      })),
    ]

    const staticEntries: Entry[] = [
      { slug: 'home', priority: 1.0, changefreq: 'weekly' },
      { slug: 'services', priority: 0.9, changefreq: 'monthly' },
      { slug: 'industries', priority: 0.8, changefreq: 'monthly' },
      { slug: 'work', priority: 0.8, changefreq: 'monthly' },
      { slug: 'packages', priority: 0.8, changefreq: 'monthly' },
      { slug: 'start-a-project', priority: 0.8, changefreq: 'yearly' },
      { slug: 'about', priority: 0.7, changefreq: 'monthly' },
      { slug: 'about/clients', priority: 0.6, changefreq: 'monthly' },
      { slug: 'blog', priority: 0.6, changefreq: 'daily' },
      { slug: 'careers', priority: 0.5, changefreq: 'monthly' },
      { slug: 'contact', priority: 0.7, changefreq: 'yearly' },
      { slug: 'company/faqs', priority: 0.4, changefreq: 'yearly' },
      { slug: 'company/privacy-policy', priority: 0.2, changefreq: 'yearly' },
      { slug: 'company/terms-of-service', priority: 0.2, changefreq: 'yearly' },
    ]

    // Dedupe defensively: a slug reachable two ways must still appear once.
    const seen = new Set<string>()
    return [...staticEntries, ...catalogEntries]
      .filter(({ slug }) => (seen.has(slug) ? false : seen.add(slug)))
      .map(({ slug, priority, changefreq }) => ({
        loc: slug === 'home' ? `${SITE_URL}/` : `${SITE_URL}/${slug}`,
        lastmod: lastmodBySlug[slug] ?? dateFallback,
        priority,
        changefreq,
      }))
  },
  ['pages-sitemap'],
  { tags: ['pages-sitemap'] },
)

export async function GET() {
  const sitemap = await getPagesSitemap()
  return getServerSideSitemap(sitemap)
}
