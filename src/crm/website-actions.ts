'use server'

import { revalidatePath, updateTag } from 'next/cache'

import { SITE_SETTINGS_TAG, writeSiteSettings } from '@/utilities/getSiteSettings'
import { TESTIMONIALS_TAG } from '@/utilities/getTestimonials'
import { crmQuery, isWideStaffUser } from './data'
import { bool, fail, num, str, type ActionResult } from './parse'

/**
 * The parts of the public website that change without a deploy: contact numbers
 * and client reviews. Admins and managers only. Saving clears the site's cache,
 * so a change shows straight away.
 */

export async function saveSiteSettings(form: FormData): Promise<ActionResult> {
  try {
    const { user } = await crmQuery()
    if (!isWideStaffUser(user)) return { ok: false, message: 'You are not allowed to do that.' }

    const value = (name: string) => str(form.get(name)) || null
    for (const name of ['phone', 'whatsapp']) {
      const number = value(name)
      if (number && number.replace(/\D/g, '').length < 7) {
        return { ok: false, message: 'Enter the full number, including the country code.' }
      }
    }

    await writeSiteSettings({
      phone: value('phone'),
      whatsapp: value('whatsapp'),
      whatsappMessage: value('whatsappMessage'),
      email: value('email'),
    })

    updateTag(SITE_SETTINGS_TAG)
    revalidatePath('/crm/website')
    return { ok: true }
  } catch (err) {
    return fail(err)
  }
}

export async function saveTestimonial(form: FormData): Promise<ActionResult> {
  try {
    const { db } = await crmQuery()
    const id = str(form.get('id'))
    const data = {
      quote: str(form.get('quote')),
      name: str(form.get('name')),
      role: str(form.get('role')) || null,
      rating: num(form.get('rating')) ?? 5,
      published: bool(form.get('published')),
      sortOrder: num(form.get('sortOrder')) ?? null,
    }

    if (id) await db.update({ collection: 'testimonials', id, data })
    else await db.create({ collection: 'testimonials', data })

    updateTag(TESTIMONIALS_TAG)
    revalidatePath('/crm/website')
    return { ok: true }
  } catch (err) {
    return fail(err)
  }
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  try {
    const { db } = await crmQuery()
    await db.delete({ collection: 'testimonials', id })
    updateTag(TESTIMONIALS_TAG)
    revalidatePath('/crm/website')
    return { ok: true }
  } catch (err) {
    return fail(err)
  }
}
