import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { cn } from '@/utilities/ui'
import { moreLink } from '@/utilities/ctaStyles'
import siteConfig from '@/config/site'
import { PlaceholderMedia } from '@/components/Catalog/Placeholder'
import { SectionHeading } from '@/components/Catalog/SectionHeading'

/**
 * Who is behind the site: the facts a buyer checks before signing.
 * TODO(content): org.registrationNumber and contact.address in src/config/site.ts,
 * and a team photo here.
 */
export const CompanyFacts: React.FC = () => {
  const { org, contact } = siteConfig
  const facts: { label: string; value: string | null | undefined }[] = [
    { label: 'Legal name', value: org.legalName },
    { label: 'Founded', value: String(org.foundingYear) },
    { label: 'Registration', value: org.registrationNumber },
    { label: 'Office', value: contact.address },
    { label: 'Works with', value: 'Businesses in Bangladesh and the UK' },
    { label: 'Email', value: contact.email },
  ]

  return (
    <section className="section-y" aria-labelledby="company-heading">
      <div className="container">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <PlaceholderMedia
            label="Team photo to be added"
            className="aspect-[4/3] w-full rounded-3xl lg:aspect-square"
          />
          <div>
            <SectionHeading id="company-heading" title="The company behind the work" />
            <dl className="mt-10 divide-y divide-border border-y border-border text-lg">
              {facts.map(({ label, value }) => (
                <div key={label} className="grid gap-x-6 py-4 sm:grid-cols-[9rem_1fr] sm:py-5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="break-words font-medium">
                    {value || (
                      <span className="text-amber-700 dark:text-amber-300">To be added</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <Link href="/about" className={cn(moreLink, 'mt-8')}>
              About the company <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
