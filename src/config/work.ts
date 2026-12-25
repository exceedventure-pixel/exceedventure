import type { DivisionSlug } from './divisions'

/**
 * "A look at what we make" and the featured case studies.
 *
 * ─── How to add a real piece of work ──────────────────────────────────────
 * 1. Put the image in public/assets/work/ (JPG or WebP, about 1600px wide).
 * 2. Find a tile below with `image: null` and set `image` and `client`.
 * 3. Optionally set `href` to the case study, e.g. '/work/sk-land'.
 * A tile with `image: null` shows as a labelled placeholder.
 */

export type WorkTile = {
  id: string
  /** What it is: Film, Photography, Website, Brand identity… */
  kind: string
  division: DivisionSlug
  /** TODO(content): `null` until the real client and image are added. */
  client: string | null
  image: string | null
  href?: string
  /** Size on the home page wall. */
  size: 'large' | 'wide' | 'tall' | 'small'
}

export const WORK_TILES: WorkTile[] = [
  {
    id: 'film-1',
    kind: 'Film',
    division: 'create-a-content',
    client: null,
    image: null,
    size: 'large',
  },
  {
    id: 'web-sk-land',
    kind: 'Online store',
    division: 'softal-core',
    client: 'SK Land',
    image: '/assets/showcase/sk-land-top.jpg',
    href: '/work/sk-land',
    size: 'wide',
  },
  {
    id: 'identity-1',
    kind: 'Brand identity',
    division: 'corporate-crafts',
    client: null,
    image: null,
    size: 'small',
  },
  {
    id: 'photo-1',
    kind: 'Product photography',
    division: 'create-a-content',
    client: null,
    image: null,
    size: 'small',
  },
  {
    id: 'photo-2',
    kind: 'Fashion photography',
    division: 'create-a-content',
    client: null,
    image: null,
    size: 'tall',
  },
  {
    id: 'web-haven-abodes',
    kind: 'Website',
    division: 'softal-core',
    client: 'Haven Abodes',
    image: '/assets/showcase/haven-abodes-top.jpg',
    href: '/work/haven-abodes',
    size: 'wide',
  },
  {
    id: 'print-1',
    kind: 'Company profile',
    division: 'corporate-crafts',
    client: null,
    image: null,
    size: 'small',
  },
  {
    id: 'packaging-1',
    kind: 'Packaging',
    division: 'corporate-crafts',
    client: null,
    image: null,
    size: 'small',
  },
  {
    id: 'web-assistintellix',
    kind: 'Web app',
    division: 'softal-core',
    client: 'AssistIntellix',
    image: '/assets/showcase/assistintellix-top.jpg',
    href: '/work/assistintellix',
    size: 'wide',
  },
]

export const tilesFor = (division: DivisionSlug): WorkTile[] =>
  WORK_TILES.filter((t) => t.division === division)

export type FeaturedProject = {
  id: string
  client: string | null
  image: string | null
  href?: string
  /** One or two sentences each. Real facts only, never invented results. */
  problem: string | null
  work: string | null
  result: string | null
}

/** TODO(content): the three projects that best show the divisions working together. */
export const FEATURED_PROJECTS: FeaturedProject[] = ['one', 'two', 'three'].map((id) => ({
  id,
  client: null,
  image: null,
  problem: null,
  work: null,
  result: null,
}))
