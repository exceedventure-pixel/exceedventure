import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import { cn } from '@/utilities/ui'
import { industryName, serviceName, type CaseStudy } from '@/config/catalog'
import { cardHover, cardSurface, tagClass } from './styles'

/** One piece of work: screenshot, client, and its industry / country tags. */
export const CaseStudyCard: React.FC<{ study: CaseStudy; className?: string }> = ({
  study,
  className,
}) => (
  <Link
    href={`/work/${study.slug}`}
    className={cn('group flex flex-col overflow-hidden', cardSurface, cardHover, className)}
  >
    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
      <Image
        src={study.image}
        alt={`${study.client} website`}
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
    </div>
    <div className="flex flex-1 flex-col gap-3 p-6 sm:p-7">
      <span className="flex items-center justify-between gap-2 text-xl font-semibold tracking-[-0.01em]">
        {study.client}
        <ArrowUpRight
          className="h-4 w-4 text-muted-foreground transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
          aria-hidden="true"
        />
      </span>
      <span className="text-sm text-muted-foreground">
        {study.services.map(serviceName).join(' · ')}
      </span>
      <span className="mt-auto flex flex-wrap gap-1.5">
        {study.industries.map((i) => (
          <span key={i} className={tagClass}>
            {industryName(i)}
          </span>
        ))}
        {study.country && <span className={tagClass}>{study.country}</span>}
        {study.own && <span className={tagClass}>Our own brand</span>}
      </span>
    </div>
  </Link>
)
