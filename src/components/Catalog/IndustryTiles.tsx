import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { cn } from '@/utilities/ui'
import { INDUSTRIES, type IndustrySlug } from '@/config/catalog'
import { Reveal } from '@/components/Reveal'
import { cardHover, cardSurface } from './styles'

/** Industry tiles linking to their pages. All eight unless `only` is given. */
export const IndustryTiles: React.FC<{ only?: IndustrySlug[]; className?: string }> = ({
  only,
  className,
}) => {
  const list = only ? INDUSTRIES.filter((i) => only.includes(i.slug)) : INDUSTRIES

  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4', className)}>
      {list.map((industry, i) => {
        const Icon = industry.icon
        return (
          <Reveal key={industry.slug} delay={Math.min(i * 50, 300)} className="h-full">
            <Link
              href={industry.href}
              className={cn('group flex h-full flex-col p-4 sm:p-5', cardSurface, cardHover)}
            >
              <Icon
                className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary"
                aria-hidden="true"
              />
              <span className="mt-6 flex items-center gap-1.5 text-sm font-semibold leading-snug sm:text-base">
                {industry.name}
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {industry.line}
              </span>
            </Link>
          </Reveal>
        )
      })}
    </div>
  )
}
