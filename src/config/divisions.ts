import type { ServiceSlug } from './catalog'

/**
 * The three divisions of Exceed Venture, and its own product.
 *
 * Exceed Venture is the company; every service belongs to one division, except
 * the ones in SUPPORT_SERVICES, which have a different buyer and are kept off
 * the home page. Read by the header, footer, home page, /services and the
 * division pages.
 */

export type DivisionSlug = 'softal-core' | 'create-a-content' | 'corporate-crafts'

export type Division = {
  slug: DivisionSlug
  href: string
  name: string
  /** What it covers, in three or four words. */
  field: string
  /** One sentence for cards and menus. */
  line: string
  logo: { light: string; dark: string }
  hero: { headline: string; accent: string; sub: string }
  seo: { title: string; description: string }
  services: ServiceSlug[]
}

export const DIVISIONS: Division[] = [
  {
    slug: 'softal-core',
    href: '/softal-core',
    name: 'Softal Core',
    field: 'Web systems & automation',
    line: 'Websites, ecommerce, lead pipelines and the automation that connects them.',
    logo: { light: '/assets/softal-core.svg', dark: '/assets/dark-softal-core.svg' },
    hero: {
      headline: 'Web systems that bring in work',
      accent: 'and keep it moving.',
      sub: 'Softal Core builds websites, online stores and lead pipelines, then automates the follow-up so enquiries do not get lost.',
    },
    seo: {
      title: 'Softal Core: Web Systems & Lead Automation',
      description:
        'Softal Core is the web systems division of Exceed Venture: websites, ecommerce, lead pipelines, automation and ads for businesses in Bangladesh and the UK.',
    },
    services: [
      'websites',
      'lead-automation',
      'ecommerce-retail-systems',
      'ads-management',
      'website-care',
    ],
  },
  {
    slug: 'create-a-content',
    href: '/create-a-content',
    name: 'Create a Content',
    field: 'Film, photo & social',
    line: 'Video, photography and the monthly content that keeps a brand visible.',
    logo: { light: '/assets/createacontent.svg', dark: '/assets/dark-createacontent.svg' },
    hero: {
      headline: 'Film, photography and content',
      accent: 'made to be used.',
      sub: 'Create a Content plans, shoots and edits, then keeps your channels supplied every month.',
    },
    seo: {
      title: 'Create a Content: Video, Photography & Social Media',
      description:
        'Create a Content is the media division of Exceed Venture: video production, photography, social media management and monthly content in Bangladesh and the UK.',
    },
    services: ['photo-video-production', 'social-media-management', 'monthly-content'],
  },
  {
    slug: 'corporate-crafts',
    href: '/corporate-crafts',
    name: 'Corporate Crafts',
    field: 'Branding & print',
    line: 'Identity, company profiles, packaging and print that match the business.',
    logo: { light: '/assets/corporate-crafts.svg', dark: '/assets/dark-corporate-crafts.svg' },
    hero: {
      headline: 'Branding and print for companies',
      accent: 'that mean business.',
      sub: 'Corporate Crafts designs identities, company profiles, stationery and packaging as one matching set.',
    },
    seo: {
      title: 'Corporate Crafts: Branding, Company Profiles & Print',
      description:
        'Corporate Crafts is the branding division of Exceed Venture: logos, brand identity, company profiles, stationery, packaging and print design.',
    },
    services: ['brand-identity', 'print-materials', 'brand-materials'],
  },
]

export const getDivision = (slug: DivisionSlug): Division =>
  DIVISIONS.find((d) => d.slug === slug) as Division

/** Offered by the company directly, outside the three divisions. */
export const SUPPORT_SERVICES: ServiceSlug[] = ['virtual-assistants']

/** Our own SaaS product. It has its own site; ours introduces it. */
export const OPEN_COMMERCE = {
  name: 'Open Commerce',
  href: '/open-commerce',
  site: 'https://opencommerce.studio',
  logo: { light: '/assets/open-commerce-light.svg', dark: '/assets/open-commerce-dark.svg' },
  line: 'Our own platform for shops that sell on Facebook and Messenger.',
  sub: 'One panel for messages, orders, stock and couriers, in Bangla and English. Designed, built and run by Exceed Venture for sellers in Bangladesh.',
  /** The problem it was built for, beside what it does about it. */
  problems: [
    {
      before: 'Customers wait until someone is free to reply',
      after: 'An AI assistant answers with the shop’s own products and prices',
    },
    {
      before: 'Orders are copied out of chats by hand',
      after: 'Orders are taken in a few steps, in one list',
    },
    {
      before: 'Nobody is sure what is left in stock',
      after: 'Stock counts down with every order',
    },
    {
      before: 'Couriers are booked on a separate site',
      after: 'Couriers are booked from the same panel',
    },
  ],
  features: [
    {
      title: 'Orders and delivery',
      body: 'Take an order from a chat or a call, confirm it, pack it and book the courier.',
    },
    {
      title: 'Messenger AI assistant',
      body: 'Answers customers using the shop’s own products, prices and rules. The owner can take over at any time.',
    },
    {
      title: 'Products and stock',
      body: 'Variants, categories and stock that counts down with every order.',
    },
    {
      title: 'A website for the shop',
      body: 'Templates, pages and banners, with web orders landing in the same list.',
    },
    {
      title: 'Costing and reports',
      body: 'Sales, costs and profit in one place, with ad tracking.',
    },
    {
      title: 'Team and roles',
      body: 'Invite staff and decide what each person can see and do.',
    },
  ],
}
