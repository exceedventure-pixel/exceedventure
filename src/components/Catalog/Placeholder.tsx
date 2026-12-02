import React from 'react'
import { cn } from '@/utilities/ui'

/**
 * A visible "this is not real content yet" marker.
 *
 * Every slot we do not have content for renders through this, so a page with
 * placeholders cannot be mistaken for a finished one. Search the repo for
 * `TODO(content)` to find what feeds each of them.
 */
export const PlaceholderNote: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <p
    className={cn(
      'rounded-xl border border-dashed border-amber-500/50 bg-amber-500/5 px-4 py-3 text-xs font-medium text-amber-700 dark:text-amber-300',
      className,
    )}
  >
    <span className="mr-1.5 font-bold uppercase tracking-wider">Placeholder</span>
    {children}
  </p>
)

/** A blank media panel standing in for a photo or video we do not have yet. */
export const PlaceholderMedia: React.FC<{ label: string; className?: string }> = ({
  label,
  className,
}) => (
  <div
    className={cn(
      'relative flex items-center justify-center overflow-hidden bg-muted/60 text-center',
      className,
    )}
  >
    <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:2.25rem_2.25rem]" />
    <span className="relative px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
      {label}
    </span>
  </div>
)
