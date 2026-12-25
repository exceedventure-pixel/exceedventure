'use client'

import React, { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ArrowRight, MessageCircle } from 'lucide-react'

import { cn } from '@/utilities/ui'
import { MONTHLY_SERVICES, PROJECT_SERVICES } from '@/config/catalog'
import { tealButton } from '@/utilities/ctaStyles'

/**
 * The short project brief.
 *
 * A plain `<form method="POST">` to the existing /api/contact intake, which
 * files it as an enquiry (`kind=quote`) and keeps any field it has no column
 * for (country, service, budget) in the enquiry's `details`. It redirects back
 * with `?sent=1`, so it works without JavaScript too.
 *
 * The query string is read through `useSearchParams` inside a Suspense
 * boundary, so the pages stay static: the fallback is the same form without
 * the status line or the pre-selected service.
 *
 * `short` is the home page's version: name, email, service, message.
 */

// TODO(content): confirm the budget bands you want to offer.
const BUDGETS = [
  'Under ৳50,000 / £500',
  '৳50,000–৳2,00,000 / £500–£2,000',
  '৳2,00,000–৳5,00,000 / £2,000–£5,000',
  'Above ৳5,00,000 / £5,000',
  'Not sure yet',
]

const COUNTRIES = ['Bangladesh', 'United Kingdom', 'Other']

const inputClass =
  'w-full rounded-xl border border-input bg-background px-4 py-3 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/50 focus:ring-2 focus:ring-ring/30'
const labelClass = 'mb-1.5 block text-sm font-medium text-muted-foreground'

type FormProps = {
  variant?: 'short' | 'full'
  whatsappHref?: string
  /** Pre-selects a service by name, e.g. from `?service=` on Start a Project. */
  defaultService?: string
  source: string
  className?: string
}

const ALL_SERVICES = [...PROJECT_SERVICES, ...MONTHLY_SERVICES]

export const ProjectBriefForm: React.FC<FormProps> = (props) => (
  <Suspense fallback={<BriefForm {...props} sent={null} />}>
    <BriefFormWithParams {...props} />
  </Suspense>
)

const BriefFormWithParams: React.FC<FormProps> = (props) => {
  const params = useSearchParams()
  const fromUrl = ALL_SERVICES.find((s) => s.slug === params.get('service'))?.name
  return (
    <BriefForm
      {...props}
      sent={params.get('sent')}
      defaultService={props.defaultService ?? fromUrl}
    />
  )
}

const BriefForm: React.FC<FormProps & { sent: string | null }> = ({
  variant = 'full',
  whatsappHref,
  defaultService,
  source,
  className,
  sent,
}) => {
  const [service, setService] = useState(defaultService ?? '')
  const full = variant === 'full'

  return (
    <div className={className}>
      {sent === '1' && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
        >
          Thanks, we have your brief and will reply within one business day.
        </p>
      )}
      {sent === 'error' && (
        <p
          role="alert"
          className="mb-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          That did not go through. Please check your email address and try again.
        </p>
      )}

      <form action="/api/contact" method="POST" className="flex flex-col gap-3 sm:gap-4">
        <input type="hidden" name="kind" value="quote" />
        <input type="hidden" name="source" value={source} />
        {/* Honeypot — see /api/contact. */}
        <input
          type="text"
          name="website_url"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute left-[-9999px] h-0 w-0 opacity-0"
        />

        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          <div>
            <label htmlFor={`${source}-name`} className={labelClass}>
              Name <span className="text-destructive">*</span>
            </label>
            <input
              id={`${source}-name`}
              name="name"
              required
              autoComplete="name"
              placeholder="Your name"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={`${source}-email`} className={labelClass}>
              Email <span className="text-destructive">*</span>
            </label>
            <input
              id={`${source}-email`}
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@company.com"
              className={inputClass}
            />
          </div>
        </div>

        {full && (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            <div>
              <label htmlFor={`${source}-org`} className={labelClass}>
                Organization
              </label>
              <input
                id={`${source}-org`}
                name="company"
                autoComplete="organization"
                placeholder="Company or organization"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={`${source}-country`} className={labelClass}>
                Country
              </label>
              <select
                id={`${source}-country`}
                name="country"
                defaultValue=""
                className={inputClass}
              >
                <option value="" disabled>
                  Select a country
                </option>
                {COUNTRIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className={cn('grid gap-3 sm:gap-4', full && 'sm:grid-cols-2')}>
          <div>
            <label htmlFor={`${source}-service`} className={labelClass}>
              Service
            </label>
            <select
              id={`${source}-service`}
              name="service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className={inputClass}
            >
              <option value="">Not sure yet</option>
              <optgroup label="Project work">
                {PROJECT_SERVICES.map((s) => (
                  <option key={s.slug}>{s.name}</option>
                ))}
              </optgroup>
              <optgroup label="Monthly support">
                {MONTHLY_SERVICES.map((s) => (
                  <option key={s.slug}>{s.name}</option>
                ))}
              </optgroup>
            </select>
          </div>
          {full && (
            <div>
              <label htmlFor={`${source}-budget`} className={labelClass}>
                Budget range
              </label>
              <select id={`${source}-budget`} name="budget" defaultValue="" className={inputClass}>
                <option value="" disabled>
                  Select a range
                </option>
                {BUDGETS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label htmlFor={`${source}-message`} className={labelClass}>
            Message <span className="text-destructive">*</span>
          </label>
          <textarea
            id={`${source}-message`}
            name="message"
            required
            rows={full ? 4 : 3}
            placeholder="What do you need, and by when?"
            className={`${inputClass} min-h-20 resize-y`}
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button type="submit" className={cn(tealButton, 'min-h-12 px-7 text-base')}>
            Send brief
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#25d366] px-6 text-base font-semibold text-white transition-colors hover:bg-[#1da851]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat on WhatsApp
            </a>
          )}
        </div>
      </form>
    </div>
  )
}
