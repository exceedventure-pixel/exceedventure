import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { WORK_TILES } from '@/config/work'
import { moreLink } from '@/utilities/ctaStyles'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { WorkTiles } from '@/components/Catalog/WorkTiles'

/** "A look at what we make": work from all three divisions, side by side. */
export const WorkWall: React.FC = () => (
  <section className="section-y bg-surface" aria-labelledby="our-work-heading">
    <div className="container">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-14">
        <SectionHeading id="our-work-heading" title="A look at what we make" />
        <Link href="/work" className={moreLink}>
          All work <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
      <WorkTiles tiles={WORK_TILES} />
    </div>
  </section>
)
