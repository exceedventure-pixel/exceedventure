'use client'

import React from 'react'

import { Reveal } from '@/components/Reveal'
import { SectionHeading } from '@/components/Catalog/SectionHeading'
import { ShowcaseCard } from './ShowcaseCard'
import { useAutoTour } from './useAutoTour'
import type { ShowcaseItem } from './types'

/**
 * The website showcase — real client sites, running live, under the homepage
 * hero.
 *
 * Three equal columns, not the bento it started as. Mixed spans meant every
 * card framed its site at a different width and scale, so the same 1440px page
 * arrived legible in one card and unreadable in the next; uniform cards make
 * the sites comparable, which is the only thing this section is for.
 *
 * The layout is deliberately airier than the boilerplate sections around it.
 * Six screenshots are six busy images — packed tight, with each title burned
 * into a dark gradient over the artwork, they read as a contact sheet. Space
 * between them, and captions set *below* the frame rather than on top of it, is
 * what turns the same six images into a portfolio. Nothing overlaps the work.
 *
 * Renders nothing at all when there is nothing published: no heading, no
 * padding, no empty band. The hero simply flows into the stats section the way
 * it did before this existed. A "coming soon" placeholder here would be worse
 * than absence — /our-works already carries that message.
 */
export const WebsiteShowcaseSection: React.FC<{ items: ShowcaseItem[] }> = ({ items }) => {
  const { gridRef, autoDelayFor, onCardHover } = useAutoTour(items.length)

  if (!items.length) return null

  return (
    <section className="section-y" aria-labelledby="showcase-heading">
      <div className="container">
        <SectionHeading
          id="showcase-heading"
          title="Real websites, running live"
          sub="These are the actual sites, not mockups. Open any of them."
          className="mb-10 sm:mb-14"
        />

        {/*
         * One up on a phone, three across on a desktop. The card scales a fixed
         * 1440px design space to whatever width it is given, so a narrower
         * column costs detail rather than layout.
         *
         * Row gaps run wider than column gaps because each card carries its
         * caption underneath — without the extra, one card's title crowds the
         * next card's frame and the grid loses its rows.
         *
         * The grid element itself is what the tour observes — its children are
         * the cards, in order, so their positions are the indices it deals in.
         */}
        <div
          ref={gridRef}
          className="grid gap-y-10 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-3 lg:gap-x-8"
        >
          {items.map((item, i) => (
            <Reveal
              key={item.id}
              // Capped: the eighth card should not wait two thirds of a second.
              delay={Math.min(i * 80, 400)}
            >
              <ShowcaseCard
                item={item}
                autoDelay={autoDelayFor(i)}
                onHoverChange={(isHovered) => onCardHover(i, isHovered)}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
