import React from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/utilities/ui'
import { getDivision } from '@/config/divisions'
import type { WorkTile } from '@/config/work'
import { PlaceholderMedia } from './Placeholder'

const SPAN: Record<WorkTile['size'], string> = {
  large: 'col-span-2 lg:row-span-2',
  wide: 'col-span-2',
  tall: 'col-span-2 lg:col-span-1 lg:row-span-2',
  small: 'col-span-1',
}

/**
 * Pieces of work, each labelled with what it is, who it was for and which
 * division made it. `wall` uses each tile's own size; `grid` makes them equal.
 * Tiles come from src/config/work.ts.
 */
export const WorkTiles: React.FC<{ tiles: WorkTile[]; layout?: 'wall' | 'grid' }> = ({
  tiles,
  layout = 'wall',
}) => (
  <ul
    className={cn(
      'grid gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8',
      layout === 'wall'
        ? 'auto-rows-[16rem] grid-flow-dense grid-cols-2 sm:auto-rows-[24rem] lg:auto-rows-[clamp(17rem,22vw,27rem)] lg:grid-cols-4'
        : 'auto-rows-[18rem] sm:auto-rows-[22rem] sm:grid-cols-2 lg:auto-rows-[clamp(20rem,26vw,32rem)] lg:grid-cols-3',
    )}
  >
    {tiles.map((tile) => (
      <li key={tile.id} className={cn('min-w-0', layout === 'wall' && SPAN[tile.size])}>
        <Tile tile={tile} />
      </li>
    ))}
  </ul>
)

const Tile: React.FC<{ tile: WorkTile }> = ({ tile }) => {
  const body = (
    <>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-muted sm:rounded-3xl">
        {tile.image ? (
          <Image
            src={tile.image}
            alt={`${tile.kind}${tile.client ? ` for ${tile.client}` : ''}`}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <PlaceholderMedia label="Work to be added" className="h-full w-full" />
        )}
      </div>
      <div className="pt-3.5">
        <span className="block text-base font-semibold leading-snug sm:text-lg">
          {tile.client ?? tile.kind}
        </span>
        <span className="block text-base text-muted-foreground">
          {tile.client ? tile.kind : getDivision(tile.division).name}
        </span>
      </div>
    </>
  )

  return tile.href ? (
    <Link href={tile.href} className="group flex h-full flex-col">
      {body}
    </Link>
  ) : (
    <div className="flex h-full flex-col">{body}</div>
  )
}
