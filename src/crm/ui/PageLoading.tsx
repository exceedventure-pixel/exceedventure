import React from 'react'

/** Shown the moment a link is clicked, while the page's records are fetched. */
export function PageLoading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse space-y-6">
      <div className="h-9 w-56 rounded-lg bg-muted" />
      <div className="h-24 rounded-xl bg-muted" />
      <div className="h-72 rounded-xl bg-muted" />
    </div>
  )
}
