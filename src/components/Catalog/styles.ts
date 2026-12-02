/**
 * The card chrome the home page's "What we do" bento already used: an alpha
 * tint of `foreground`, one step off the background in either theme.
 */
export const cardSurface =
  'rounded-2xl bg-foreground/[0.04] ring-1 ring-foreground/[0.07] transition-[background-color,box-shadow] duration-300 dark:bg-white/[0.06] dark:ring-white/[0.07]'

export const cardHover =
  'hover:bg-foreground/[0.07] hover:shadow-xl hover:shadow-foreground/5 dark:hover:bg-white/[0.1] dark:hover:shadow-2xl dark:hover:shadow-black/40'

/** Small rounded tag under a card: industry, country, service. */
export const tagClass =
  'inline-flex items-center rounded-full border border-border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground'
