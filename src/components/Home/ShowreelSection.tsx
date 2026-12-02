import React from 'react'
import { Play } from 'lucide-react'

import { SHOWREEL } from '@/config/catalog'
import { Reveal } from '@/components/Reveal'

/**
 * Full-width showreel, with sound and controls — the hero's loop is muted.
 * TODO(content): set SHOWREEL.video / SHOWREEL.poster in src/config/catalog.ts.
 */
export const ShowreelSection: React.FC = () => (
  <section aria-label="Showreel" className="py-16 sm:py-20">
    <div className="container">
      <Reveal className="relative mx-auto aspect-video w-full max-w-7xl overflow-hidden rounded-3xl bg-black ring-1 ring-foreground/10">
        {SHOWREEL.video ? (
          <video
            className="h-full w-full object-cover"
            src={SHOWREEL.video}
            poster={SHOWREEL.poster ?? undefined}
            controls
            playsInline
            preload="none"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_center,rgba(0,194,190,0.18),transparent_65%)] text-white">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/10 sm:h-20 sm:w-20">
              <Play className="h-6 w-6 translate-x-0.5 sm:h-8 sm:w-8" aria-hidden="true" />
            </span>
            <span className="rounded-full border border-dashed border-amber-400/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-300">
              Showreel video placeholder
            </span>
          </div>
        )}
      </Reveal>
    </div>
  </section>
)
