import {
  Armchair,
  Briefcase,
  Building2,
  Camera,
  Globe,
  HandHeart,
  HardHat,
  Headset,
  Hotel,
  IdCard,
  Images,
  PartyPopper,
  PenTool,
  Printer,
  ScanBarcode,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Target,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

/**
 * The site's catalogue: services, industries, packages and case studies.
 *
 * One file, read by the header, the footer, the home page and every service /
 * industry / work page — so a name or a URL is written exactly once and the
 * menus can never drift from the pages they point at.
 *
 * ─── Placeholders ──────────────────────────────────────────────────────────
 * Anything we do not have real content for is marked `TODO(content)` here and,
 * where it reaches the page, rendered with a visible "placeholder" marker so it
 * cannot ship by accident. Search the repo for `TODO(content)` to find them all.
 * Never fill these with invented client names, numbers or quotes.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export type ServiceGroup = 'project' | 'monthly'

export type ServiceSlug =
  | 'photo-video-production'
  | 'websites'
  | 'lead-automation'
  | 'brand-identity'
  | 'print-materials'
  | 'brand-materials'
  | 'ecommerce-retail-systems'
  | 'social-media-management'
  | 'monthly-content'
  | 'ads-management'
  | 'virtual-assistants'
  | 'website-care'

export type IndustrySlug =
  | 'energy-solar'
  | 'real-estate'
  | 'interior-architecture'
  | 'infrastructure-construction'
  | 'ngos-development'
  | 'corporate-brands'
  | 'hospitality-tourism'
  | 'retail-ecommerce'
  | 'events-entertainment'

export type PackageId =
  | 'social-media'
  | 'content-supply'
  | 'ads'
  | 'virtual-assistants'
  | 'website-care'
  | 'pay-monthly-website'
  | 'event-coverage'
  | 'brand-starter'

export type Faq = { q: string; a: string | null }

export type Service = {
  slug: ServiceSlug
  href: string
  name: string
  /** One-line outcome — the menu description and the card body. */
  outcome: string
  group: ServiceGroup
  icon: LucideIcon
  hero: {
    headline: string
    accent: string
    sub: string
    /**
     * Image for the hero card. `null` renders the card's placeholder panel.
     * TODO(content): add a real photo/video still for every service.
     */
    media: string | null
  }
  /** "What you get" checklist. */
  deliverables: string[]
  /** Platforms / tools named on the page (Websites mentions WordPress etc.). */
  platforms?: string[]
  industries: IndustrySlug[]
  /** Packages that price this service. Empty → "Quoted per project". */
  packages: PackageId[]
  /** `a: null` renders as a visible placeholder answer. */
  faqs: Faq[]
}

export type Industry = {
  slug: IndustrySlug
  href: string
  name: string
  /** One line, in the menu and on the tiles. */
  line: string
  icon: LucideIcon
  hero: { headline: string; accent: string; sub: string }
  /** Their problems, each mapped to the service that answers it. */
  problems: { problem: string; service: ServiceSlug }[]
  bundle: { name: string; services: ServiceSlug[]; note: string }
  /**
   * TODO(content): every industry page's copy is a first draft written for
   * structure. While this is true the page shows a "draft copy" marker.
   */
  draft: boolean
  /**
   * Whether we have client work to show for this industry. Only these appear in
   * the menus, tiles, footer and sitemap. The other pages still open by URL but
   * ask search engines not to index them. Set to `true` once there is a project.
   */
  live: boolean
}

export type Price = { bdt: number | null; gbp: number | null }

export type Package = {
  id: PackageId
  name: string
  kind: 'monthly' | 'fixed'
  /** Which service page this package belongs to. */
  service: ServiceSlug
  /** Unit after the price: "/month", "half day", … */
  unit: string
  summary: string
  /** TODO(content): real prices. `null` renders as "Price on request (TBC)". */
  price: Price
  /** TODO(content): confirm inclusions — these are suggested starting points. */
  includes: string[]
  /** Optional sub-tiers, e.g. Event Coverage half day / full day. */
  variants?: { label: string; price: Price }[]
}

export type CaseStudy = {
  slug: string
  client: string
  url?: string
  /** Screenshot / hero image. */
  image: string
  services: ServiceSlug[]
  industries: IndustrySlug[]
  /** ISO-ish label shown as a tag: 'UK', 'Bangladesh'. `null` hides the tag. */
  country: 'UK' | 'Bangladesh' | null
  /** Our own brand, not a client: labelled as such and left out of client lists. */
  own?: boolean
  /** TODO(content): one-paragraph summary. `null` renders a placeholder. */
  summary: string | null
}

// ─── Services ────────────────────────────────────────────────────────────────

const PLACEHOLDER_FAQS: Faq[] = [
  // TODO(content): replace with the questions clients actually ask, per service.
  { q: 'How long does a typical project take?', a: null },
  { q: 'What do you need from us to get started?', a: null },
  { q: 'Do you work with clients outside Bangladesh and the UK?', a: null },
]

export const SERVICES: Service[] = [
  // Project work
  {
    slug: 'photo-video-production',
    href: '/services/photo-video-production',
    name: 'Photo & Video Production',
    outcome: 'Shoots and films that make the work look as good as it is',
    group: 'project',
    icon: Camera,
    hero: {
      headline: 'Footage that makes people',
      accent: 'take you seriously.',
      sub: 'Brand films, project walkthroughs, event coverage and photography, planned, shot and edited by one team.',
      media: null,
    },
    deliverables: [
      'Pre-production: brief, shot list and schedule',
      'On-site photo and video crew',
      'Drone footage where permitted',
      'Edited brand film or walkthrough',
      'Short cut-downs for social media',
      'Retouched photo set, web and print ready',
    ],
    industries: [
      'real-estate',
      'interior-architecture',
      'infrastructure-construction',
      'hospitality-tourism',
      'events-entertainment',
      'ngos-development',
    ],
    packages: ['event-coverage'],
    faqs: PLACEHOLDER_FAQS,
  },
  {
    slug: 'websites',
    href: '/services/websites',
    name: 'Websites & Redesign',
    outcome: 'Fast sites your team can edit, built to bring in enquiries',
    group: 'project',
    icon: Globe,
    hero: {
      headline: 'A website that works as hard as',
      accent: 'your sales team.',
      sub: 'New builds and redesigns on WordPress, Shopify or a custom stack. Quick to load, easy to edit and clear about what you do.',
      media: '/assets/showcase/haven-abodes.jpg',
    },
    deliverables: [
      'Sitemap, wireframes and design',
      'Mobile-first build',
      'Editable pages your team can update',
      'Contact forms wired to your inbox',
      'Basic on-page SEO and analytics',
      'Launch, hosting setup and handover',
    ],
    platforms: ['WordPress', 'Shopify', 'Custom (Next.js)'],
    industries: [
      'real-estate',
      'interior-architecture',
      'corporate-brands',
      'ngos-development',
      'hospitality-tourism',
      'retail-ecommerce',
    ],
    packages: ['pay-monthly-website', 'website-care'],
    faqs: PLACEHOLDER_FAQS,
  },
  {
    slug: 'lead-automation',
    href: '/services/lead-automation',
    name: 'Lead Pipelines & Automation',
    outcome: 'Every enquiry captured, followed up and tracked in one place',
    group: 'project',
    icon: Workflow,
    hero: {
      headline: 'Stop losing leads',
      accent: 'between the cracks.',
      sub: 'We connect your forms, ads and inboxes to one pipeline, then automate the replies, reminders and handovers.',
      media: null,
    },
    deliverables: [
      'Lead capture from forms, ads and messages',
      'One pipeline showing where every lead stands',
      'Automatic replies and follow-up reminders',
      'Alerts to the right person on your team',
      'Connections between the tools you already use',
      'Dashboard and team training',
    ],
    industries: ['energy-solar', 'real-estate', 'retail-ecommerce', 'corporate-brands'],
    packages: [],
    faqs: PLACEHOLDER_FAQS,
  },
  {
    slug: 'brand-identity',
    href: '/services/brand-identity',
    name: 'Brand Identity',
    outcome: 'Logo, colours and type that make you recognisable',
    group: 'project',
    icon: PenTool,
    hero: {
      headline: 'Look like one company,',
      accent: 'not four.',
      sub: 'Logo, colours, typography and clear rules for using them, so everything that follows matches.',
      media: '/assets/carousel/image-4.png',
    },
    deliverables: [
      'Logo and logo variations',
      'Colour palette',
      'Typography',
      'Icons, patterns and graphic style',
      'Brand guidelines',
      'Logo files for print and screen',
    ],
    industries: [
      'corporate-brands',
      'energy-solar',
      'real-estate',
      'retail-ecommerce',
      'infrastructure-construction',
    ],
    packages: ['brand-starter'],
    faqs: PLACEHOLDER_FAQS,
  },
  {
    slug: 'print-materials',
    href: '/services/print-materials',
    name: 'Print Materials',
    outcome: 'Brochures, profiles and packaging, ready for the press',
    group: 'project',
    icon: Printer,
    hero: {
      headline: 'Print that holds up',
      accent: 'in the meeting.',
      sub: 'Company profiles, brochures, banners and packaging, designed and prepared for the printer.',
      media: null,
    },
    deliverables: [
      'Company profiles',
      'Brochures, flyers and leaflets',
      'Annual reports and catalogues',
      'Banners, backdrops and posters',
      'Packaging, labels and stickers',
      'Print-ready files and print management',
    ],
    industries: [
      'corporate-brands',
      'energy-solar',
      'real-estate',
      'retail-ecommerce',
      'infrastructure-construction',
    ],
    packages: [],
    faqs: PLACEHOLDER_FAQS,
  },
  {
    slug: 'brand-materials',
    href: '/services/brand-materials',
    name: 'Brand Materials',
    outcome: 'Stationery and everyday items that carry your brand',
    group: 'project',
    icon: IdCard,
    hero: {
      headline: 'Your brand on',
      accent: 'everything you hand over.',
      sub: 'Business cards, letterheads, ID cards and templates your team uses every day, all in one matching set.',
      media: null,
    },
    deliverables: [
      'Business cards',
      'Letterheads and envelopes',
      'ID cards and lanyards',
      'Invoice and document templates',
      'Presentation templates',
      'Social media templates and covers',
    ],
    industries: [
      'corporate-brands',
      'energy-solar',
      'real-estate',
      'retail-ecommerce',
      'infrastructure-construction',
    ],
    packages: [],
    faqs: PLACEHOLDER_FAQS,
  },
  {
    slug: 'ecommerce-retail-systems',
    href: '/services/ecommerce-retail-systems',
    name: 'Ecommerce & Retail Systems',
    outcome: 'Online store and shop floor running from one system',
    group: 'project',
    icon: ScanBarcode,
    hero: {
      headline: 'Your shop online and on the floor,',
      accent: 'in one system.',
      sub: 'An online store plus a management panel that runs POS, stock and orders, with the hardware set up for you.',
      media: '/assets/showcase/buno-home-decor.jpg',
    },
    deliverables: [
      'Online store with checkout',
      'Full management panel',
      'POS with receipt printer and barcode scanner',
      'Automated stock and order updates',
      'One-click setup and staff training',
      'Ongoing support',
    ],
    industries: ['retail-ecommerce', 'hospitality-tourism', 'interior-architecture'],
    packages: [],
    faqs: PLACEHOLDER_FAQS,
  },

  // Monthly support
  {
    slug: 'social-media-management',
    href: '/services/social-media-management',
    name: 'Social Media Management',
    outcome: 'Pages that post consistently and sound like you',
    group: 'monthly',
    icon: Share2,
    hero: {
      headline: 'Show up every week,',
      accent: 'without the scramble.',
      sub: 'Planning, design, captions, posting and community replies across your social channels, every month.',
      media: '/assets/carousel/image-7.png',
    },
    deliverables: [
      'Monthly content calendar',
      'Designed posts and stories',
      'Captions and hashtags',
      'Scheduling and posting',
      'Comment and inbox moderation',
      'Monthly one-page report',
    ],
    industries: [
      'real-estate',
      'hospitality-tourism',
      'retail-ecommerce',
      'corporate-brands',
      'events-entertainment',
    ],
    packages: ['social-media'],
    faqs: PLACEHOLDER_FAQS,
  },
  {
    slug: 'monthly-content',
    href: '/services/monthly-content',
    name: 'Monthly Content Supply',
    outcome: 'A steady supply of photos, reels and graphics every month',
    group: 'monthly',
    icon: Images,
    hero: {
      headline: 'Fresh content every month,',
      accent: 'on brand.',
      sub: 'A fixed monthly batch of photos, short videos and graphics for your team to post, advertise and present with.',
      media: '/assets/carousel/image-2.png',
    },
    deliverables: [
      'Monthly shoot day or remote production',
      'Short-form videos and reels',
      'Edited photo set',
      'Graphics and carousels',
      'Shared library, organised by month',
    ],
    industries: ['real-estate', 'hospitality-tourism', 'retail-ecommerce', 'corporate-brands'],
    packages: ['content-supply'],
    faqs: PLACEHOLDER_FAQS,
  },
  {
    slug: 'ads-management',
    href: '/services/ads-management',
    name: 'Ads Management',
    outcome: 'Paid campaigns you can trace to enquiries and sales',
    group: 'monthly',
    icon: Target,
    hero: {
      headline: 'Ad spend you can',
      accent: 'trace to a sale.',
      sub: 'Meta and Google campaigns set up, run and reported on every month, measured on enquiries rather than reach.',
      media: '/assets/hero/meta-ads.webp',
    },
    deliverables: [
      'Account and tracking setup',
      'Audience and campaign plan',
      'Ad creative and copy',
      'Ongoing optimisation',
      'Monthly results report',
    ],
    platforms: ['Meta (Facebook & Instagram)', 'Google Ads'],
    industries: ['real-estate', 'retail-ecommerce', 'hospitality-tourism', 'events-entertainment'],
    packages: ['ads'],
    faqs: PLACEHOLDER_FAQS,
  },
  {
    slug: 'virtual-assistants',
    href: '/services/virtual-assistants',
    name: 'Virtual Assistants & Operations',
    outcome: 'Trained assistants for admin, bookings and client follow-up',
    group: 'monthly',
    icon: Headset,
    hero: {
      headline: 'Hand off the admin,',
      accent: 'keep the control.',
      sub: 'Dedicated assistants who handle bookings, inboxes, invoices and day-to-day operations for your team.',
      media: null,
    },
    deliverables: [
      'Dedicated, trained assistant',
      'Inbox and calendar management',
      'Booking and reservation handling',
      'Invoices and payment follow-up',
      'Client portal and CRM updates',
      'Weekly task summary',
    ],
    industries: ['real-estate', 'hospitality-tourism', 'corporate-brands', 'ngos-development'],
    packages: ['virtual-assistants'],
    faqs: PLACEHOLDER_FAQS,
  },
  {
    slug: 'website-care',
    href: '/services/website-care',
    name: 'Website Care',
    outcome: 'Updates, backups and fixes so the site never goes stale',
    group: 'monthly',
    icon: ShieldCheck,
    hero: {
      headline: 'Your website, looked after',
      accent: 'every month.',
      sub: 'Hosting, updates, backups, security checks and small content changes, handled for a fixed monthly fee.',
      media: null,
    },
    deliverables: [
      'Managed hosting',
      'Plugin, theme and platform updates',
      'Daily backups',
      'Uptime and security monitoring',
      'Small content edits each month',
      'Monthly health report',
    ],
    industries: [
      'real-estate',
      'corporate-brands',
      'ngos-development',
      'hospitality-tourism',
      'retail-ecommerce',
    ],
    packages: ['website-care'],
    faqs: PLACEHOLDER_FAQS,
  },
]

export const PROJECT_SERVICES = SERVICES.filter((s) => s.group === 'project')
export const MONTHLY_SERVICES = SERVICES.filter((s) => s.group === 'monthly')

export const getService = (slug: string): Service | undefined =>
  SERVICES.find((s) => s.slug === slug)

// ─── Industries ──────────────────────────────────────────────────────────────

export const INDUSTRIES: Industry[] = [
  {
    slug: 'energy-solar',
    href: '/industries/energy-solar',
    name: 'Energy & Solar',
    line: 'Identity, explainers and lead systems for technical companies',
    icon: Sun,
    hero: {
      headline: 'Make technical work',
      accent: 'easy to buy.',
      sub: 'Branding, company profiles, explainer videos and websites for solar, energy audit and engineering consultancy firms.',
    },
    problems: [
      {
        problem: 'Buyers who do not understand what you offer',
        service: 'photo-video-production',
      },
      { problem: 'A company profile that undersells your expertise', service: 'print-materials' },
      { problem: 'Enquiries nobody follows up', service: 'lead-automation' },
      {
        problem: 'Social pages that go quiet between projects',
        service: 'social-media-management',
      },
    ],
    bundle: {
      name: 'Energy company bundle',
      services: ['brand-identity', 'websites', 'social-media-management'],
      note: 'Identity and company profile, a website, then monthly explainers and posts.',
    },
    draft: true,
    live: true,
  },
  {
    slug: 'real-estate',
    href: '/industries/real-estate',
    name: 'Real Estate & Developers',
    line: 'Walkthroughs, listings sites and campaigns that sell units',
    icon: Building2,
    hero: {
      headline: 'Sell the project',
      accent: 'before it is built.',
      sub: 'Walkthrough films, project websites and lead campaigns for developers, agents and property groups.',
    },
    problems: [
      {
        problem: 'Renders and site photos that do not do the project justice',
        service: 'photo-video-production',
      },
      { problem: 'A website buyers cannot browse on a phone', service: 'websites' },
      { problem: 'Enquiries that dry up between launches', service: 'ads-management' },
      { problem: 'Brochures that look nothing like the website', service: 'print-materials' },
    ],
    bundle: {
      name: 'Project launch bundle',
      services: ['photo-video-production', 'websites', 'ads-management'],
      note: 'Shoot, project site and launch campaign, then monthly social and ads.',
    },
    draft: true,
    live: true,
  },
  {
    slug: 'interior-architecture',
    href: '/industries/interior-architecture',
    name: 'Interior & Architecture',
    line: 'Portfolio photography and sites that show the craft',
    icon: Armchair,
    hero: {
      headline: 'Let the work',
      accent: 'speak first.',
      sub: 'Interior and architectural photography, portfolio websites and print for studios and practices.',
    },
    problems: [
      { problem: 'Finished projects photographed on a phone', service: 'photo-video-production' },
      { problem: 'A portfolio that is hard to update', service: 'websites' },
      { problem: 'No steady stream of new work to post', service: 'monthly-content' },
    ],
    bundle: {
      name: 'Portfolio bundle',
      services: ['photo-video-production', 'websites', 'monthly-content'],
      note: 'Project shoots, a portfolio site, then monthly content.',
    },
    draft: true,
    live: false,
  },
  {
    slug: 'infrastructure-construction',
    href: '/industries/infrastructure-construction',
    name: 'Infrastructure & Construction',
    line: 'Progress films and profiles for tenders and stakeholders',
    icon: HardHat,
    hero: {
      headline: 'Show the scale',
      accent: 'of what you deliver.',
      sub: 'Progress documentation, drone footage, company profiles and websites for contractors and infrastructure firms.',
    },
    problems: [
      {
        problem: 'No record of progress to show clients and funders',
        service: 'photo-video-production',
      },
      { problem: 'A company profile that undersells the track record', service: 'print-materials' },
      { problem: 'A website that has not changed in years', service: 'websites' },
    ],
    bundle: {
      name: 'Company profile bundle',
      services: ['photo-video-production', 'brand-identity', 'websites'],
      note: 'Site footage, a printed and digital profile, and a refreshed website.',
    },
    draft: true,
    live: true,
  },
  {
    slug: 'ngos-development',
    href: '/industries/ngos-development',
    name: 'NGOs & Development',
    line: 'Impact stories, reports and sites for donors and partners',
    icon: HandHeart,
    hero: {
      headline: 'Make the impact',
      accent: 'visible.',
      sub: 'Field documentation, impact films, annual reports and websites for NGOs and development programmes.',
    },
    problems: [
      {
        problem: 'Field work that never gets properly documented',
        service: 'photo-video-production',
      },
      { problem: 'Reports and materials that look inconsistent', service: 'print-materials' },
      { problem: 'A website donors cannot navigate', service: 'websites' },
    ],
    bundle: {
      name: 'Programme visibility bundle',
      services: ['photo-video-production', 'brand-identity', 'websites'],
      note: 'Field documentation, report design and a website to host it all.',
    },
    draft: true,
    live: false,
  },
  {
    slug: 'corporate-brands',
    href: '/industries/corporate-brands',
    name: 'Corporate & Brands',
    line: 'Identity, films and websites that match the reputation',
    icon: Briefcase,
    hero: {
      headline: 'Look as established',
      accent: 'as you are.',
      sub: 'Identity, corporate films, websites and ongoing content for companies that have outgrown their materials.',
    },
    problems: [
      { problem: 'Materials that look like four different companies', service: 'brand-identity' },
      { problem: 'No video that explains what you do', service: 'photo-video-production' },
      { problem: 'Social channels that go quiet for months', service: 'social-media-management' },
    ],
    bundle: {
      name: 'Brand refresh bundle',
      services: ['brand-identity', 'photo-video-production', 'websites'],
      note: 'Identity refresh, a corporate film and a website, then monthly social.',
    },
    draft: true,
    live: true,
  },
  {
    slug: 'hospitality-tourism',
    href: '/industries/hospitality-tourism',
    name: 'Hospitality & Tourism',
    line: 'Photos, reels and booking-ready sites that fill rooms',
    icon: Hotel,
    hero: {
      headline: 'Make them want',
      accent: 'to be there.',
      sub: 'Photography, reels, websites and social for hotels, resorts, restaurants and tour operators.',
    },
    problems: [
      {
        problem: 'Listing photos that do not match the experience',
        service: 'photo-video-production',
      },
      { problem: 'Guests who book through someone else', service: 'websites' },
      { problem: 'Social pages that post once a month', service: 'social-media-management' },
      {
        problem: 'Reservations and inboxes that need a full-time person',
        service: 'virtual-assistants',
      },
    ],
    bundle: {
      name: 'Season-ready bundle',
      services: ['photo-video-production', 'websites', 'social-media-management'],
      note: 'A property shoot, a booking-ready website and monthly social.',
    },
    draft: true,
    live: false,
  },
  {
    slug: 'retail-ecommerce',
    href: '/industries/retail-ecommerce',
    name: 'Retail & Ecommerce',
    line: 'Stores, POS and stock in one system, plus content that sells',
    icon: ShoppingBag,
    hero: {
      headline: 'One system for the shop',
      accent: 'and the store.',
      sub: 'Online stores, POS and stock management, product photography and ads for retailers.',
    },
    problems: [
      {
        problem: 'Stock counts that never match between shop and website',
        service: 'ecommerce-retail-systems',
      },
      { problem: 'Product photos that do not sell', service: 'photo-video-production' },
      { problem: 'Ads that bring clicks but not orders', service: 'ads-management' },
    ],
    bundle: {
      name: 'Retail system bundle',
      services: ['ecommerce-retail-systems', 'photo-video-production', 'ads-management'],
      note: 'Store and POS setup, a product shoot, then monthly ads.',
    },
    draft: true,
    live: true,
  },
  {
    slug: 'events-entertainment',
    href: '/industries/events-entertainment',
    name: 'Events & Entertainment',
    line: 'Coverage, promos and recap films for every event',
    icon: PartyPopper,
    hero: {
      headline: 'Sell out the next one',
      accent: 'with this one.',
      sub: 'Event coverage, promo videos, recap films, print and ads for organisers, venues and brands.',
    },
    problems: [
      { problem: 'No footage to promote the next event', service: 'photo-video-production' },
      { problem: 'Last-minute print and branding', service: 'print-materials' },
      { problem: 'Ticket sales that rely on word of mouth', service: 'ads-management' },
    ],
    bundle: {
      name: 'Event bundle',
      services: ['photo-video-production', 'print-materials', 'ads-management'],
      note: 'Event branding and print, coverage on the day, and a promo campaign.',
    },
    draft: true,
    live: false,
  },
]

/** The industries we can show work for. Use this for menus, tiles and sitemaps. */
export const LIVE_INDUSTRIES = INDUSTRIES.filter((i) => i.live)

export const getIndustry = (slug: string): Industry | undefined =>
  INDUSTRIES.find((i) => i.slug === slug)

// ─── Packages ────────────────────────────────────────────────────────────────

/** TODO(content): every price below. `null` shows "Price TBC". */
const TBC: Price = { bdt: null, gbp: null }

export const PACKAGES: Package[] = [
  // Monthly
  {
    id: 'social-media',
    name: 'Social Media',
    kind: 'monthly',
    service: 'social-media-management',
    unit: '/month',
    summary: 'Planned, designed and posted for you.',
    price: TBC,
    includes: [
      'Monthly content calendar',
      'Designed posts and stories',
      'Posting and moderation',
      'Monthly report',
    ],
  },
  {
    id: 'content-supply',
    name: 'Content Supply',
    kind: 'monthly',
    service: 'monthly-content',
    unit: '/month',
    summary: 'A fixed monthly batch of photos, reels and graphics.',
    price: TBC,
    includes: ['Monthly shoot or production', 'Short-form videos', 'Edited photo set', 'Graphics'],
  },
  {
    id: 'ads',
    name: 'Ads Management',
    kind: 'monthly',
    service: 'ads-management',
    unit: '/month',
    summary: 'Meta and Google campaigns run and reported monthly. Ad spend billed separately.',
    price: TBC,
    includes: [
      'Campaign setup and tracking',
      'Ad creative',
      'Ongoing optimisation',
      'Monthly report',
    ],
  },
  {
    id: 'virtual-assistants',
    name: 'Virtual Assistants',
    kind: 'monthly',
    service: 'virtual-assistants',
    unit: '/month',
    summary: 'A trained assistant for admin, bookings and follow-up.',
    price: TBC,
    includes: [
      'Dedicated assistant',
      'Inbox and calendar',
      'Bookings and invoices',
      'Weekly summary',
    ],
  },
  {
    id: 'website-care',
    name: 'Website Care',
    kind: 'monthly',
    service: 'website-care',
    unit: '/month',
    summary: 'Hosting, updates, backups and small edits.',
    price: TBC,
    includes: [
      'Managed hosting',
      'Updates and backups',
      'Security monitoring',
      'Small monthly edits',
    ],
  },

  // Fixed
  {
    id: 'pay-monthly-website',
    name: 'Pay Monthly Website',
    kind: 'fixed',
    service: 'websites',
    unit: '/month',
    summary: 'A professional website for a fixed monthly fee instead of a large upfront cost.',
    price: TBC,
    includes: [
      'Design and build',
      'Hosting and care included',
      'Small monthly edits',
      'Minimum term applies',
    ],
  },
  {
    id: 'event-coverage',
    name: 'Event Coverage',
    kind: 'fixed',
    service: 'photo-video-production',
    unit: '',
    summary: 'Photo and video crew for your event, with edited highlights.',
    price: TBC,
    includes: [
      'Photographer and videographer',
      'Edited photo set',
      'Highlight film',
      'Social cut-downs',
    ],
    variants: [
      { label: 'Half day', price: TBC },
      { label: 'Full day', price: TBC },
    ],
  },
  {
    id: 'brand-starter',
    name: 'Brand Starter',
    kind: 'fixed',
    service: 'brand-identity',
    unit: 'one-off',
    summary: 'The essentials for a new or refreshed brand.',
    price: TBC,
    includes: [
      'Logo and colour palette',
      'Typography',
      'Business card design',
      'Social profile kit',
    ],
  },
]

export const getPackage = (id: PackageId): Package | undefined => PACKAGES.find((p) => p.id === id)

// ─── Case studies ────────────────────────────────────────────────────────────

/**
 * Built from the live client sites already on the home page.
 *
 * TODO(content): confirm each client's industry and country, write the
 * summaries, and add photo/video/branding projects as they are cleared for use.
 * Tags marked "confirm" were inferred from the client's own domain/name.
 */
const ALL_CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'haven-abodes',
    client: 'Haven Abodes',
    url: 'https://havenabodes.co.uk/',
    image: '/assets/showcase/haven-abodes.jpg',
    services: ['websites'],
    industries: ['real-estate'], // TODO(content): confirm
    country: 'UK',
    summary: null,
  },
  {
    slug: 'sphinx-property-group',
    client: 'Sphinx Property Group',
    url: 'https://sphinx-propertygroup.co.uk/',
    image: '/assets/showcase/sphinx-property-group.jpg',
    services: ['websites'],
    industries: ['real-estate'],
    country: 'UK',
    summary: null,
  },
  {
    slug: 'buno-home-decor',
    client: 'Buno Home Decor',
    url: 'https://bunohomedecor.com/bd',
    image: '/assets/showcase/buno-home-decor.jpg',
    services: ['ecommerce-retail-systems', 'websites'],
    industries: ['retail-ecommerce'],
    country: 'Bangladesh',
    own: true,
    summary: null,
  },
  {
    slug: 'sk-land',
    client: 'SK Land',
    url: 'https://sklandbd.com/',
    image: '/assets/showcase/sk-land.jpg',
    services: ['ecommerce-retail-systems', 'websites'],
    industries: ['retail-ecommerce'], // Shoes and clothing.
    country: 'Bangladesh',
    summary: null,
  },
  {
    slug: 'assistintellix',
    client: 'AssistIntellix',
    url: 'https://assistintellix.com/',
    image: '/assets/showcase/assistintellix.jpg',
    // Client dashboard / web app — kept as portfolio work.
    services: ['websites'],
    industries: ['corporate-brands'], // TODO(content): confirm
    country: null, // TODO(content): confirm
    summary: null,
  },
  {
    slug: 'assist-growth',
    client: 'Assist Growth',
    url: 'https://assist-growth.com/',
    image: '/assets/showcase/assist-growth.jpg',
    services: ['websites'],
    industries: ['corporate-brands'], // TODO(content): confirm
    country: null, // TODO(content): confirm
    summary: null,
  },
  {
    slug: 'vorexo',
    client: 'Vorexo',
    url: 'https://vorexo.netlify.app/',
    image: '/assets/showcase/vorexo.jpg',
    services: ['websites'],
    industries: ['corporate-brands'], // TODO(content): confirm
    country: null, // TODO(content): confirm
    summary: null,
  },
]

/** Bangladesh first, then the UK, then anything still to be confirmed. */
const COUNTRY_ORDER = ['Bangladesh', 'UK', null]
export const CASE_STUDIES: CaseStudy[] = [...ALL_CASE_STUDIES].sort(
  (a, b) => COUNTRY_ORDER.indexOf(a.country) - COUNTRY_ORDER.indexOf(b.country),
)

/** Client work only: leaves out brands we own. */
export const CLIENT_STUDIES = CASE_STUDIES.filter((c) => !c.own)

export const getCaseStudy = (slug: string): CaseStudy | undefined =>
  CASE_STUDIES.find((c) => c.slug === slug)

export const caseStudiesFor = (filter: {
  service?: ServiceSlug
  industry?: IndustrySlug
}): CaseStudy[] =>
  CASE_STUDIES.filter(
    (c) =>
      (!filter.service || c.services.includes(filter.service)) &&
      (!filter.industry || c.industries.includes(filter.industry)),
  )

/** Name lookups for tags and filters. */
export const serviceName = (slug: ServiceSlug): string => getService(slug)?.name ?? slug
export const industryName = (slug: IndustrySlug): string => getIndustry(slug)?.name ?? slug

/** Showreel. TODO(content): drop the files in public/assets/showreel/ and set these. */
export const SHOWREEL: { video: string | null; poster: string | null } = {
  video: null, // e.g. '/assets/showreel/showreel.mp4' (muted, looping, ≤10 MB)
  poster: null, // e.g. '/assets/showreel/poster.jpg' (also the mobile still)
}
