/** A client review, as the home page needs it. Plain values, safe to send to the browser. */
export type Testimonial = {
  id: string
  quote: string
  name: string
  /** Title and company, or null to leave the second line off. */
  role: string | null
  /** 1–5. */
  rating: number
  /** One or two letters, shown in place of a photo. */
  initials: string
}
