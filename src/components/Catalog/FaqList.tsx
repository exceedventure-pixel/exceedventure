import React from 'react'
import { Plus } from 'lucide-react'
import type { Faq } from '@/config/catalog'

/** Native disclosure rows, so it works with no JavaScript. */
export const FaqList: React.FC<{ faqs: Faq[] }> = ({ faqs }) => (
  <div className="divide-y divide-border border-y border-border">
    {faqs.map((faq) => (
      <details key={faq.q} className="group py-1">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-base font-semibold [&::-webkit-details-marker]:hidden">
          {faq.q}
          <Plus
            className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-45"
            aria-hidden="true"
          />
        </summary>
        <p className="pb-5 text-sm leading-relaxed text-muted-foreground">
          {/* TODO(content): answers. */}
          {faq.a ?? '[Placeholder answer — to be written.]'}
        </p>
      </details>
    ))}
  </div>
)
