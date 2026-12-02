/**
 * The teal "Start a Project" fill, shared by the header, the home hero and the
 * CTAs. Fixed brand teal in both themes (see `--brand-teal` in globals.css),
 * with near-black text, which reads on the teal in either theme.
 */
export const tealButton =
  'inline-flex items-center justify-center gap-2 rounded-full bg-brand-teal font-semibold text-black shadow-lg shadow-brand-teal/20 transition-[background-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:bg-brand-teal/90 hover:shadow-xl hover:shadow-brand-teal/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-teal'

/** The quiet partner to `tealButton`. */
export const outlineButton =
  'inline-flex items-center justify-center gap-2 rounded-full border border-border font-medium transition-colors duration-200 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
