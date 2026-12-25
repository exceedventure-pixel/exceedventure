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
      'rounded-xl border border-dashed border-amber-500/50 bg-amber-500/5 px-4 py-3 text-sm font-medium text-amber-700 dark:text-amber-300',
      className,
    )}
  >
    <span className="mr-1.5 font-semibold">Placeholder</span>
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
      'flex items-center justify-center overflow-hidden bg-foreground/[0.05] text-center dark:bg-white/[0.07]',
      className,
    )}
  >
    <span className="px-4 text-sm text-muted-foreground">{label}</span>
  </div>
)
