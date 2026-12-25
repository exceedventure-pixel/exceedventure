import React from 'react'
import Link from 'next/link'

import { cn } from '@/utilities/ui'
import { LIVE_INDUSTRIES, type IndustrySlug } from '@/config/catalog'
import { Reveal } from '@/components/Reveal'
import { cardGrid, cardHover, cardSurface } from './styles'

/** Industry tiles linking to their pages. All live ones unless `only` is given. */
export const IndustryTiles: React.FC<{ only?: IndustrySlug[]; className?: string }> = ({
  only,
  className,
}) => {
  const list = only ? LIVE_INDUSTRIES.filter((i) => only.includes(i.slug)) : LIVE_INDUSTRIES

  return (
    <div className={cn(cardGrid(list.length), className)}>
      {list.map((industry, i) => {
        const Icon = industry.icon
        return (
          <Reveal key={industry.slug} delay={Math.min(i * 50, 300)} className="h-full">
            <Link
              href={industry.href}
              className={cn('flex h-full flex-col p-7 sm:p-10 lg:min-h-72', cardSurface, cardHover)}
            >
              <Icon className="h-9 w-9 text-primary" strokeWidth={1.5} aria-hidden="true" />
              <span className="type-title mt-7 lg:mt-auto lg:pt-10">{industry.name}</span>
              <span className="mt-2 text-lg leading-relaxed text-muted-foreground">
                {industry.line}
              </span>
            </Link>
          </Reveal>
        )
      })}
    </div>
  )
}
