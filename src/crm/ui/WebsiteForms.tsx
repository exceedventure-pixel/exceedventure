'use client'

import React from 'react'

import type { SiteSettings } from '@/utilities/getSiteSettings'
import { deleteTestimonial, saveSiteSettings, saveTestimonial } from '@/crm/website-actions'
import { ActionButton, useToast } from './actions'
import { ActionForm, Button, Drawer, Field, Input, Select, Textarea } from './form'

export const SiteSettingsForm: React.FC<{ values: SiteSettings }> = ({ values }) => {
  const toast = useToast()
  return (
    <ActionForm action={saveSiteSettings} onDone={() => toast('Saved. The website is updated.')}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Phone" hint="Shown as you type it, e.g. +880 1700 000000.">
          <Input name="phone" type="tel" defaultValue={values.phone ?? ''} />
        </Field>
        <Field label="WhatsApp" hint="With the country code. Empty hides the WhatsApp button.">
          <Input name="whatsapp" type="tel" defaultValue={values.whatsapp ?? ''} />
        </Field>
        <Field label="Email">
          <Input name="email" type="email" defaultValue={values.email ?? ''} />
        </Field>
        <Field label="WhatsApp opening message" hint="Filled in for the visitor. Optional.">
          <Textarea name="whatsappMessage" defaultValue={values.whatsappMessage ?? ''} />
        </Field>
      </div>
    </ActionForm>
  )
}

export type TestimonialValues = {
  id: number
  quote: string
  name: string
  role: string
  rating: number
  published: boolean
  sortOrder: number | null
}

const STARS = [5, 4, 3, 2, 1].map((n) => ({
  label: `${n} star${n === 1 ? '' : 's'}`,
  value: String(n),
}))

export const TestimonialForm: React.FC<{ values?: TestimonialValues }> = ({ values }) => (
  <Drawer
    title={values ? 'Edit review' : 'New review'}
    trigger={
      <Button variant={values ? 'secondary' : 'primary'}>{values ? 'Edit' : 'New review'}</Button>
    }
  >
    {(close) => (
      <ActionForm action={saveTestimonial} onDone={close} submitLabel="Save review">
        {values && <input type="hidden" name="id" value={values.id} />}
        <div className="space-y-3">
          <Field label="What they said" hint="Their own words. Two or three sentences.">
            <Textarea name="quote" rows={5} maxLength={320} required defaultValue={values?.quote} />
          </Field>
          <Field label="Name">
            <Input name="name" required defaultValue={values?.name} />
          </Field>
          <Field label="Title and company">
            <Input name="role" defaultValue={values?.role} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Rating">
              <Select name="rating" defaultValue={String(values?.rating ?? 5)} options={STARS} />
            </Field>
            <Field label="Position" hint="Lower comes first.">
              <Input name="sortOrder" type="number" defaultValue={values?.sortOrder ?? ''} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" defaultChecked={values?.published ?? true} />
            Show on the website
          </label>
        </div>
      </ActionForm>
    )}
  </Drawer>
)

export const DeleteTestimonial: React.FC<{ id: number }> = ({ id }) => (
  <ActionButton
    tone="danger"
    confirm="Delete this review?"
    success="Review deleted."
    action={() => deleteTestimonial(String(id))}
  >
    Delete
  </ActionButton>
)
