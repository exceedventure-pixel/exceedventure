import siteConfig from '@/config/site'
import { CASE_STUDIES, LIVE_INDUSTRIES, SERVICES } from '@/config/catalog'
import { DIVISIONS, OPEN_COMMERCE } from '@/config/divisions'

const SITE_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || siteConfig.url

const getPagesSitemap = () => {
    const lastmod = new Date().toISOString()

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
        lastmod,
        priority,
        changefreq,
      }))
}

export const dynamic = 'force-static'

export async function GET() {
  const urls = getPagesSitemap().map(
    (page) => `  <url>
    <loc>${page.loc}</loc>
    <lastmod>${page.lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`,
  )
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } })
}
