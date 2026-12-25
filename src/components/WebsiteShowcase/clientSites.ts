import { CASE_STUDIES, industryName } from '@/config/catalog'
import { SHOWCASE_ITEMS } from './items'

/** The live sites, tagged from the catalogue and in its order (Bangladesh first). */
export const CLIENT_SITES = CASE_STUDIES.flatMap((study) => {
  const item = SHOWCASE_ITEMS.find((i) => i.url === study.url)
  if (!item) return []
  return [
    {
      ...item,
      industry: study.industries[0] ? industryName(study.industries[0]) : null,
      country: study.country,
    },
  ]
})
