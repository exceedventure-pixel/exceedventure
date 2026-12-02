import React from 'react'
import { cn } from '@/utilities/ui'
import { Reveal } from '@/components/Reveal'

/** Eyebrow, big bold headline with an accented tail, and an optional line. */
export const SectionHeading: React.FC<{
  eyebrow?: string
  title: string
  accent?: string
  sub?: React.ReactNode
  id?: string
  align?: 'left' | 'center'
  className?: string
  /** h1 on index pages that have no hero of their own. */
  as?: 'h1' | 'h2'
}> = ({ eyebrow, title, accent, sub, id, align = 'left', className, as: Tag = 'h2' }) => (
  <Reveal className={cn(align === 'center' && 'mx-auto max-w-2xl text-center', className)}>
    {eyebrow && (
      <span className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
        {eyebrow}
      </span>
    )}
    <Tag
      id={id}
      className={cn('text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl', eyebrow && 'mt-3')}
    >
      {title}
      {accent && <span className="text-primary"> {accent}</span>}
    </Tag>
    {sub && (
      <p
        className={cn(
          'mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base',
          align === 'center' && 'mx-auto',
        )}
      >
        {sub}
      </p>
    )}
  </Reveal>
)
