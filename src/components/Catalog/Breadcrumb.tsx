import React from 'react'
import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

export type Crumb = { name: string; href: string }

/** Visible trail, rendered inside the hero so it counts toward its height. */
export const Breadcrumb: React.FC<{ trail: Crumb[] }> = ({ trail }) => (
  <nav aria-label="Breadcrumb" className="container">
    <ol className="-my-2 flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-muted-foreground">
      {trail.map((crumb, i) => {
        const last = i === trail.length - 1
        return (
          <li key={crumb.href} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3 shrink-0 opacity-50" aria-hidden="true" />}
            {last ? (
              <span className="py-2 font-medium text-foreground" aria-current="page">
                {crumb.name}
              </span>
            ) : (
              <Link
                href={crumb.href}
                className="flex items-center gap-1 py-2 transition-colors hover:text-primary"
              >
                {i === 0 && <Home className="h-3 w-3 shrink-0" aria-hidden="true" />}
                {crumb.name}
              </Link>
            )}
          </li>
        )
      })}
    </ol>
  </nav>
)
