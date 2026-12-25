/** A flat panel, one step off whatever it sits on, in either theme. */
export const cardSurface = 'rounded-3xl bg-foreground/[0.045] dark:bg-white/[0.07]'

/** Columns for a row of cards, chosen so the last row is never left short. */
export const cardGrid = (count: number): string =>
  count === 5
    ? 'grid gap-3 sm:gap-5 lg:grid-cols-6 lg:[&>*]:col-span-2 lg:[&>*:nth-child(n+4)]:col-span-3'
    : (COLUMNS[count] ?? 'grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3')

const COLUMNS: Record<number, string> = {
  1: 'grid',
  2: 'grid gap-3 sm:grid-cols-2 sm:gap-5',
  4: 'grid gap-3 sm:grid-cols-2 sm:gap-5',
}

export const cardHover =
  'transition-colors duration-300 hover:bg-foreground/[0.08] dark:hover:bg-white/[0.12]'

/** Small rounded tag under a card: industry, country, service. */
export const tagClass =
  'inline-flex items-center rounded-full bg-foreground/[0.06] px-3 py-1 text-sm text-muted-foreground'
