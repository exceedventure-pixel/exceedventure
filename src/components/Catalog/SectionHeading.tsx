import React from 'react'
import { cn } from '@/utilities/ui'
import { Reveal } from '@/components/Reveal'

/** A section's headline, with an optional line under it. */
export const SectionHeading: React.FC<{
  title: React.ReactNode
  sub?: React.ReactNode
  id?: string
  className?: string
  /** h1 on index pages that have no hero of their own. */
  as?: 'h1' | 'h2'
}> = ({ title, sub, id, className, as: Tag = 'h2' }) => (
  <Reveal className={cn('max-w-5xl', className)}>
    <Tag id={id} className={Tag === 'h1' ? 'type-hero' : 'type-headline'}>
      {title}
    </Tag>
    {sub && <p className="type-lede mt-5 max-w-3xl text-muted-foreground">{sub}</p>}
  </Reveal>
)
