/**
 * The teal "Start a Project" fill, shared by the header, the home hero and the
 * CTAs. Fixed brand teal in both themes (see `--brand-teal` in globals.css),
 * with near-black text, which reads on the teal in either theme.
 */
export const tealButton =
  'inline-flex items-center justify-center gap-2 rounded-full bg-brand-teal font-medium text-black transition-colors duration-200 hover:bg-brand-teal/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal'

/** The quiet partner to `tealButton`. */
export const outlineButton =
  'inline-flex items-center justify-center gap-2 rounded-full border border-foreground/20 font-medium transition-colors duration-200 hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

/** Size for a button that leads a page or a section. */
export const largeButton = 'min-h-13 px-8 text-lg'

/** A text link that leads on to another page. Pair with an ArrowRight. */
export const moreLink =
  'inline-flex min-h-11 items-center gap-1.5 text-lg font-medium text-primary underline-offset-4 hover:underline'
