import type { Metadata } from 'next'
import React from 'react'

import { getPageSEO } from '@/utilities/getPageSEO'
import { generatePageMeta } from '@/utilities/generateMeta'
import { jsonLdScript } from '@/utilities/jsonld'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'

export const dynamic = 'force-static'
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const seoDoc = await getPageSEO('company/faqs').catch(() => null)
  return generatePageMeta({ slug: 'company/faqs', seoDoc, fallbackTitle: 'FAQs' })
}

const faqs = [
  {
    question: 'What services do you offer?',
    answer:
      'Project work: photo and video production, websites and redesigns, branding and print, and ecommerce and retail systems. Monthly support: social media management, monthly content supply, ads management, virtual assistants and website care.',
  },
  {
    question: 'How can I get started?',
    answer:
      'Send a short brief through the Start a Project page, or message us on WhatsApp. We will come back with a plan and a quote.',
  },
  {
    question: 'What is your pricing model?',
    answer:
      'Monthly support and a few common one-offs have fixed packages, listed on the Packages page. Everything else is quoted per project.',
  },
  {
    question: 'How long does a typical project take?',
    answer:
      'It depends on the scope. We give you a timeline with the quote, before any work starts.',
  },
  {
    question: 'Do you offer ongoing support?',
    answer:
      'Yes. Project clients can continue on a monthly package, such as Website Care for a website or Social Media Management after a shoot.',
  },
]

export default function FAQsPage() {
  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            },
          ]),
        }}
      />

      <PageHero
        variant="compact"
        title="Frequently Asked Questions"
        subtitle="Find answers to common questions about our services, pricing, and processes."
      />

      <div className="container pb-20 sm:pb-32">
        <div className="mx-auto max-w-4xl space-y-3">
          {faqs.map((faq, i) => (
            <Reveal key={faq.question} delay={i * 60}>
              <details className="group rounded-3xl bg-surface p-2 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-xl font-medium">
                  {faq.question}
                  <svg
                    className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m19.5 8.25-7.5 7.5-7.5-7.5"
                    />
                  </svg>
                </summary>
                <p className="px-5 pb-5 pt-0 text-lg leading-relaxed text-muted-foreground">
                  {faq.answer}
                </p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  )
}
