import React from 'react'
import Link from 'next/link'

import { cn } from '@/utilities/ui'
import { getService, type ServiceSlug } from '@/config/catalog'
import { Reveal } from '@/components/Reveal'
import { cardGrid, cardHover, cardSurface } from './styles'

/** A row of service cards: icon, name, one-line outcome. */
export const ServiceCards: React.FC<{ slugs: ServiceSlug[]; className?: string }> = ({
  slugs,
  className,
}) => (
  <div className={cn(cardGrid(slugs.length), className)}>
    {slugs.map((slug, i) => {
      const service = getService(slug)
      if (!service) return null
      const Icon = service.icon
      return (
        <Reveal key={slug} delay={Math.min(i * 60, 300)} className="h-full">
          <Link
            href={service.href}
            className={cn('flex h-full flex-col p-7 sm:p-10 lg:min-h-80', cardSurface, cardHover)}
          >
            <Icon className="h-9 w-9 text-primary" strokeWidth={1.5} aria-hidden="true" />
            <span className="type-title mt-7 lg:mt-auto lg:pt-12">{service.name}</span>
            <span className="mt-2 text-lg leading-relaxed text-muted-foreground">
              {service.outcome}
            </span>
          </Link>
        </Reveal>
      )
    })}
  </div>
)
