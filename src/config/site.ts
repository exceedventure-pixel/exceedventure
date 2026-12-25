import { Briefcase, Building2, Handshake, Layers, Mail, Tag, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { LIVE_INDUSTRIES, SERVICES, getService, type Service } from './catalog'
import { DIVISIONS, OPEN_COMMERCE } from './divisions'

// Header rows for the Services panel.
const toMenuItem = (s: Service): NavMenuItem => ({
  label: s.name,
  href: s.href,
  description: s.outcome,
  icon: s.icon,
})

/** One row in a header panel: a page and the one line that sells it. */
export type NavMenuItem = {
  label: string
  href: string
  /** One-line outcome shown under the label. */
  description?: string
  icon?: LucideIcon
}

/** A titled column inside a mega panel. */
export type NavColumn = {
  heading?: string
  /** Makes the heading a link, e.g. to the division's page. */
  href?: string
  /** Quiet line under the heading. */
  note?: string
  items: NavMenuItem[]
}

export type NavLink = {
  label: string
  href: string
  icon?: LucideIcon
  /**
   * How the item opens. `mega` is the wide panel with columns (Services,
   * Industries); `dropdown` is the small list (About). No panel → plain link.
   */
  panel?: 'mega' | 'dropdown'
  columns?: NavColumn[]
  /** Label of the panel's index link. Defaults to "All <label>". */
  allLabel?: string
  /** Quiet links along the panel's foot, before "Not sure where to start?". */
  panelLinks?: { label: string; href: string }[]
}

export type FooterLinkGroup = {
  heading: string
  links: { label: string; href: string }[]
}

export type SocialLink = {
  platform: string
  href: string
  icon: 'twitter' | 'linkedin' | 'github' | 'instagram' | 'facebook' | 'youtube' | 'tiktok'
}

export type SiteConfig = {
  name: string
  tagline: string
  description: string
  url: string
  logo: {
    text: string
    imagePath?: string
  }
  seo: {
    titleTemplate: string
    defaultTitle: string
    defaultDescription: string
    defaultOgImage: string
    twitterHandle: string
    googleVerification: string
    bingVerification: string
    /** GA4 measurement id, e.g. `G-XXXXXXXXXX`. Empty disables analytics. */
    googleAnalyticsId: string
  }
  nav: NavLink[]
  footerLinks: FooterLinkGroup[]
  contact: {
    email: string
    phone?: string
    address?: string
  }
  social: SocialLink[]
  org: {
    legalName: string
    foundingYear: number
    /** Trade licence or company registration number. `null` shows a placeholder. */
    registrationNumber: string | null
    areaServed: string
  }
}

const siteConfig: SiteConfig = {
  // ─── Identity ──────────────────────────────────────────────────────────────
  name: 'Exceed Venture',
  tagline: 'Web systems, media and branding.',
  description:
    'Exceed Venture builds web systems, media and branding for businesses in Bangladesh and the UK, through three divisions: Softal Core, Create a Content and Corporate Crafts.',
  url: process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000',

  // ─── Logo ──────────────────────────────────────────────────────────────────
  logo: {
    text: 'Exceed Venture',
    // Theme-aware SVG logo is rendered directly by the Logo component.
  },

  // ─── SEO defaults ──────────────────────────────────────────────────────────
  seo: {
    titleTemplate: '%s | Exceed Venture',
    defaultTitle: 'Exceed Venture | Web Systems, Media & Branding Company',
    defaultDescription:
      'Exceed Venture builds web systems, media and branding for businesses in Bangladesh and the UK, through three divisions: Softal Core, Create a Content and Corporate Crafts.',
    defaultOgImage: '/website-template-OG.webp',
    twitterHandle: '@exceedventure',
    googleVerification: process.env.GOOGLE_SITE_VERIFICATION ?? '',
    bingVerification: process.env.BING_SITE_VERIFICATION ?? '',
    // Falls back to the live property, so no env var is needed to ship. Set the
    // variable to override it per environment — or to '' to switch it off.
    googleAnalyticsId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? 'G-M3TZ34VWYP',
  },

  // ─── Navigation ────────────────────────────────────────────────────────────
  /*
   * Divisions come from src/config/divisions.ts; services and industries from
   * src/config/catalog.ts, so the menus, the footer and the pages all read the same names and URLs.
   */
  nav: [
    { label: 'Work', href: '/work', icon: Briefcase },
    {
      label: 'What we do',
      href: '/services',
      allLabel: 'All services',
      icon: Layers,
      panel: 'mega',
      columns: DIVISIONS.map((d) => ({
        heading: d.name,
        href: d.href,
        note: d.field,
        items: d.services.flatMap((slug) => {
          const service = getService(slug)
          return service ? [toMenuItem(service)] : []
        }),
      })),
      panelLinks: [{ label: 'See packages', href: '/packages' }],
    },
    {
      label: 'Industries',
      href: '/industries',
      icon: Building2,
      panel: 'mega',
      columns: [
        {
          items: LIVE_INDUSTRIES.map((i) => ({
            label: i.name,
            href: i.href,
            description: i.line,
            icon: i.icon,
          })),
        },
      ],
    },
    {
      label: 'About',
      href: '/about',
      icon: Users,
      panel: 'dropdown',
      columns: [
        {
          items: [
            {
              label: 'Company',
              href: '/about',
              description: 'Who we are and how we work',
              icon: Users,
            },
            {
              label: 'Clients',
              href: '/about/clients',
              description: 'Who we work with, by industry',
              icon: Handshake,
            },
            {
              label: 'Packages',
              href: '/packages',
              description: 'Monthly and fixed-price packages',
              icon: Tag,
            },
            {
              label: 'Contact',
              href: '/contact',
              description: 'Call, WhatsApp or email us',
              icon: Mail,
            },
          ],
        },
      ],
    },
  ],

  // ─── Footer links ──────────────────────────────────────────────────────────
  footerLinks: [
    {
      heading: 'Company divisions',
      links: [
        ...DIVISIONS.map((d) => ({ label: d.name, href: d.href })),
        { label: OPEN_COMMERCE.name, href: OPEN_COMMERCE.href },
      ],
    },
    {
      heading: 'Services',
      links: SERVICES.map((s) => ({ label: s.name, href: s.href })),
    },
    {
      heading: 'Industries',
      links: LIVE_INDUSTRIES.map((i) => ({ label: i.name, href: i.href })),
    },
    {
      heading: 'Company',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Our Work', href: '/work' },
        { label: 'Packages', href: '/packages' },
        { label: 'Careers', href: '/careers' },
        { label: 'Contact', href: '/contact' },
        { label: 'FAQs', href: '/company/faqs' },
        { label: 'Client Login', href: '/portal/login' },
        { label: 'Privacy Policy', href: '/company/privacy-policy' },
        { label: 'Terms of Service', href: '/company/terms-of-service' },
      ],
    },
  ],

  // ─── Contact ───────────────────────────────────────────────────────────────
  contact: {
    email: 'hello@exceedventure.com',
    address: '',
  },

  // ─── Social ────────────────────────────────────────────────────────────────
  social: [
    { platform: 'Facebook', href: 'https://www.facebook.com/exceedventure', icon: 'facebook' },
    { platform: 'Instagram', href: 'https://www.instagram.com/exceed_venture', icon: 'instagram' },
    {
      platform: 'LinkedIn',
      href: 'https://www.linkedin.com/company/exceedventure',
      icon: 'linkedin',
    },
    { platform: 'YouTube', href: 'https://www.youtube.com/@ExceedVenture', icon: 'youtube' },
    { platform: 'TikTok', href: 'https://www.tiktok.com/@exceedventure', icon: 'tiktok' },
  ],

  // ─── Organization (used for JSON-LD structured data) ───────────────────────
  org: {
    legalName: 'Exceed Venture',
    foundingYear: 2020,
    registrationNumber: null, // TODO(content)
    areaServed: 'Worldwide',
  },
}

export default siteConfig
