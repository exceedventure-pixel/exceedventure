import type { NextConfig } from 'next'

export const redirects: NextConfig['redirects'] = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header' as const,
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  /*
   * The 2026 restructure. Old service, solution and resource URLs point at the
   * page that now covers them, so bookmarks and search results keep working.
   *
   * Order matters: Next takes the first match, so specific paths come before
   * the `:path*` catch-alls of the same section.
   */
  const p = (source: string, destination: string) => ({ source, destination, permanent: true })

  const restructureRedirects = [
    // Websites & Softwares
    p('/websites-softwares', '/services/websites'),
    p('/websites-softwares/e-commerce/:path*', '/services/ecommerce-retail-systems'),
    p('/websites-softwares/pay-monthly-websites/:path*', '/services/websites'),
    p('/websites-softwares/:path*', '/services/websites'),

    // Digital Marketing
    p('/digital-marketing', '/services'),
    p('/digital-marketing/media-buying/:path*', '/services/ads-management'),
    p('/digital-marketing/smm-va', '/services/social-media-management'),
    p('/digital-marketing/smm-va/:path+', '/services/virtual-assistants'),
    p('/digital-marketing/niche-marketing/:path*', '/industries'),
    p('/digital-marketing/:path*', '/services'),

    // Automation & AI
    p('/automation-ai/:path*', '/services/lead-automation'),

    // Creative & Branding
    p('/creative-branding/content-supply/:path*', '/services/monthly-content'),
    p('/creative-branding/ui-ux-design/:path*', '/services/websites'),
    p('/creative-branding/brand-materials/brochures-flyers-leaflets', '/services/print-materials'),
    p('/creative-branding/brand-materials/:path*', '/services/brand-materials'),
    p('/creative-branding/:path*', '/services/brand-identity'),

    // The old /solutions overview pages
    p('/solutions/websites-apps', '/services/websites'),
    p('/solutions/branding', '/services/brand-identity'),
    p('/solutions/content-supply', '/services/monthly-content'),
    p('/solutions/media-buying', '/services/ads-management'),
    p('/solutions/smm-va', '/services/social-media-management'),
    p('/solutions/automation', '/services/lead-automation'),
    p('/solutions/:path*', '/services'),

    // Older still: the /services/* slugs from before /solutions
    p('/services/websites-web-systems', '/services/websites'),
    p('/services/automation-ai', '/services/lead-automation'),
    p('/services/media-buying-seo', '/services/ads-management'),
    p('/services/creative-assets-branding', '/services/brand-identity'),
    p('/services/branding-print', '/services/brand-identity'),

    // Renamed pages
    p('/our-works', '/work'),
    p('/pricing', '/packages'),
    p('/resources/:path*', '/'),

    // The blog never had a post
    p('/blog/:path*', '/'),
    p('/search', '/'),
    p('/posts-sitemap.xml', '/pages-sitemap.xml'),

    // The old admin panel
    { source: '/admin/:path*', destination: '/crm', permanent: false },

    // Divisions: the misspelled URL, and the old overview page
    p('/creata-content', '/create-a-content'),
    p('/ventures', '/services'),
  ]

  return [internetExplorerRedirect, ...restructureRedirects]
}
