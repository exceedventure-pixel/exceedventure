import { unstable_cache } from 'next/cache'
import siteConfig from '@/config/site'
import { query } from '@/db/pool'

/**
 * Contact channels for the header, footer and contact page. Edited in the CRM
 * under Website.
 *
 * Cached, because the header is on every page and these change a few times a
 * year; saving in the CRM clears the cache. If the database cannot be reached
 * the site falls back to config/site and keeps working.
 */

export type SiteSettings = {
  phone: string | null
  whatsapp: string | null
  whatsappMessage: string | null
  email: string | null
}

export type ContactChannels = {
  phone?: string
  /** `tel:` form, digits only. */
  phoneHref?: string
  whatsapp?: string
  /** Full wa.me link including any pre-filled message. */
  whatsappHref?: string
  email?: string
}

export const SITE_SETTINGS_TAG = 'site-settings'

const EMPTY: SiteSettings = { phone: null, whatsapp: null, whatsappMessage: null, email: null }

/** The one row, as stored. For the CRM's form. */
export const readSiteSettings = async (): Promise<SiteSettings> => {
  const [row] = await query<SiteSettings>(
    'select phone, whatsapp, whatsapp_message as "whatsappMessage", email from site_settings order by id limit 1',
  )
  return row ?? EMPTY
}

export const writeSiteSettings = async (settings: SiteSettings): Promise<void> => {
  const values = [settings.phone, settings.whatsapp, settings.whatsappMessage, settings.email]
  const updated = await query(
    `update site_settings set phone = $1, whatsapp = $2, whatsapp_message = $3, email = $4, updated_at = now()
     where id = (select min(id) from site_settings) returning id`,
    values,
  )
  if (updated.length === 0) {
    await query(
      `insert into site_settings (phone, whatsapp, whatsapp_message, email, created_at, updated_at)
       values ($1, $2, $3, $4, now(), now())`,
      values,
    )
  }
}

/** `+44 20 1234 5678` → `+442012345678`. Dialers reject the spaces. */
const telDigits = (value: string) =>
  `${value.trim().startsWith('+') ? '+' : ''}${value.replace(/\D/g, '')}`

const toChannels = (settings: SiteSettings): ContactChannels => {
  const phone = settings.phone?.trim() || undefined
  const whatsapp = settings.whatsapp?.trim() || undefined
  const message = settings.whatsappMessage?.trim()

  return {
    phone,
    phoneHref: phone && `tel:${telDigits(phone)}`,
    whatsapp,
    // wa.me wants digits only: no plus, no spaces.
    whatsappHref:
      whatsapp &&
      `https://wa.me/${whatsapp.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`,
    email: settings.email?.trim() || siteConfig.contact.email || undefined,
  }
}

const load = unstable_cache(readSiteSettings, ['site-settings'], {
  tags: [SITE_SETTINGS_TAG],
  revalidate: 3600,
})

/** A page is refreshed as often as the shortest-lived thing on it. */
const retrySoon = unstable_cache(async () => true, ['retry-soon'], { revalidate: 60 })

export const getSiteSettings = async (): Promise<ContactChannels> => {
  try {
    return toChannels(await load())
  } catch {
    // Outside the cache on purpose, so an outage is not remembered for an hour.
    // Pages made meanwhile (every page, during a build) are redone after a minute.
    await retrySoon()
    return toChannels({ ...EMPTY, phone: siteConfig.contact.phone ?? null })
  }
}
