import React from 'react'
import { Play } from 'lucide-react'

import { SHOWREEL } from '@/config/catalog'
import { Reveal } from '@/components/Reveal'

/**
 * Full-width showreel, with sound and controls — the hero's loop is muted.
 * TODO(content): set SHOWREEL.video / SHOWREEL.poster in src/config/catalog.ts.
 */
export const ShowreelSection: React.FC = () => (
  <section aria-label="Showreel" className="section-y">
    <div className="container">
      <Reveal className="relative aspect-video w-full overflow-hidden rounded-3xl bg-black">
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
          <div className="flex h-full w-full flex-col items-center justify-center gap-4 text-white">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/10 sm:h-20 sm:w-20">
              <Play className="h-6 w-6 translate-x-0.5 sm:h-8 sm:w-8" aria-hidden="true" />
            </span>
            <span className="text-base text-white/75">Showreel to be added</span>
          </div>
        )}
      </Reveal>
    </div>
  </section>
)
