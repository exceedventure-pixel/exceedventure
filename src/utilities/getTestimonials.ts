import { unstable_cache } from 'next/cache'

import type { Testimonial } from '@/components/Testimonials/types'
import { systemDb } from '@/db/store'

/**
 * Published client reviews for the home page. Edited in the CRM under Website,
 * which clears this cache on save. Never throws: with no reviews, or no
 * database, the home page shows its placeholders.
 */

export const TESTIMONIALS_TAG = 'testimonials'

/** "Briana Patton" → "BP". */
const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')

const load = unstable_cache(
  async (): Promise<Testimonial[]> => {
    const { docs } = await systemDb.find({
      collection: 'testimonials',
      where: { published: { equals: true } },
      sort: ['sortOrder', '-createdAt'],
      limit: 24,
      pagination: false,
    })
    return docs.map((doc) => ({
      id: String(doc.id),
      quote: doc.quote.trim(),
      name: doc.name.trim(),
      role: doc.role?.trim() || null,
      rating: doc.rating,
      initials: initialsOf(doc.name),
    }))
  },
  ['testimonials'],
  { tags: [TESTIMONIALS_TAG], revalidate: 3600 },
)

export const getTestimonials = async (): Promise<Testimonial[]> => load().catch(() => [])
