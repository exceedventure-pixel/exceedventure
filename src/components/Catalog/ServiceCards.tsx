import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { cn } from '@/utilities/ui'
import { getService, type ServiceSlug } from '@/config/catalog'
import { Reveal } from '@/components/Reveal'
import { cardHover, cardSurface } from './styles'

/** A row of service cards: icon, name, one-line outcome. */
export const ServiceCards: React.FC<{ slugs: ServiceSlug[]; className?: string }> = ({
  slugs,
  className,
}) => (
  <div className={cn('grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3', className)}>
    {slugs.map((slug, i) => {
      const service = getService(slug)
      if (!service) return null
      const Icon = service.icon
      return (
        <Reveal key={slug} delay={Math.min(i * 60, 300)} className="h-full">
          <Link
            href={service.href}
            className={cn('group flex h-full items-start gap-4 p-4 sm:p-5', cardSurface, cardHover)}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="flex items-center gap-1.5 text-sm font-semibold sm:text-base">
                {service.name}
                <ArrowRight
                  className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {service.outcome}
              </span>
            </span>
          </Link>
        </Reveal>
      )
    })}
  </div>
)
