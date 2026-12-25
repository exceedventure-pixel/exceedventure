import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { ArrowUpRight } from 'lucide-react'

import { CASE_STUDIES, getCaseStudy, getIndustry, getService } from '@/config/catalog'
import { generatePageMeta } from '@/utilities/generateMeta'
import { getSiteSettings } from '@/utilities/getSiteSettings'
import { LetsTalkSection } from '@/components/LetsTalk'
import { Breadcrumb, type Crumb } from '@/components/Catalog/Breadcrumb'
import { PageSchema } from '@/components/Catalog/PageSchema'
import { CaseStudyCard } from '@/components/Catalog/CaseStudyCard'
import { PlaceholderNote } from '@/components/Catalog/Placeholder'
import { cardSurface, tagClass } from '@/components/Catalog/styles'

export const revalidate = 3600

// Not `dynamicParams = false`: with it, clearing the cache from the CRM turns
// every one of these pages into a 404. Unknown slugs reach notFound() below.
export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const study = getCaseStudy(slug)
  if (!study) return {}
  return generatePageMeta({
    slug: `work/${study.slug}`,
    title: `${study.client} — Case Study`,
    description: study.summary ?? `${study.client}: a project by Exceed Venture.`,
  })
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params
  const study = getCaseStudy(slug)
  if (!study) notFound()

  const { whatsappHref } = await getSiteSettings()
  const more = CASE_STUDIES.filter(
    (c) => c.slug !== study.slug && c.industries.some((i) => study.industries.includes(i)),
  ).slice(0, 3)

  const trail: Crumb[] = [
    { name: 'Home', href: '/' },
    { name: 'Work', href: '/work' },
    { name: study.client, href: `/work/${study.slug}` },
  ]

  return (
    <>
      <PageSchema name={study.client} description={study.summary ?? undefined} trail={trail} />

      <section className="pb-12 pt-8 sm:pb-16 sm:pt-10">
        <Breadcrumb trail={trail} />
        <div className="container mt-8">
          <div>
            <div className="flex flex-wrap gap-1.5">
              {study.industries.map((i) => (
                <Link key={i} href={getIndustry(i)?.href ?? '/industries'} className={tagClass}>
                  {getIndustry(i)?.name}
                </Link>
              ))}
              {study.country && <span className={tagClass}>{study.country}</span>}
              {study.own && <span className={tagClass}>Our own brand</span>}
            </div>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {study.client}
            </h1>

            <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
              <div>
                {study.summary ? (
                  <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                    {study.summary}
                  </p>
                ) : (
                  // TODO(content): case study write-up — brief, what we did, result.
                  <PlaceholderNote>
                    Case study write-up still to come: the brief, what we did, and the result.
                  </PlaceholderNote>
                )}
              </div>
              <dl className={`space-y-4 p-5 text-sm ${cardSurface}`}>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Services
                  </dt>
                  <dd className="mt-1 flex flex-col gap-1">
                    {study.services.map((s) => (
                      <Link
                        key={s}
                        href={getService(s)?.href ?? '/services'}
                        className="font-medium hover:text-primary"
                      >
                        {getService(s)?.name}
                      </Link>
                    ))}
                  </dd>
                </div>
                {study.url && (
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Live site
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={study.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-primary"
                      >
                        {new URL(study.url).host}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className={`relative mt-10 aspect-[16/10] overflow-hidden ${cardSurface}`}>
              <Image
                src={study.image}
                alt={`${study.client} website`}
                fill
                priority
                sizes="(min-width: 1280px) 72rem, 100vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {more.length > 0 && (
        <section className="bg-surface py-16">
          <div className="container">
            <div>
              <h2 className="mb-8 text-2xl font-bold tracking-tight sm:text-3xl">
                More in this industry
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {more.map((c) => (
                  <CaseStudyCard key={c.slug} study={c} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <LetsTalkSection whatsappHref={whatsappHref} source={`work:${study.slug}`} />
    </>
  )
}
