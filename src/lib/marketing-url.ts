/** Public marketing site base (no trailing slash). Set in production deploy. */
export function marketingOrigin(): string {
  const o = (import.meta.env.VITE_MARKETING_ORIGIN as string | undefined)?.replace(/\/$/, '')
  if (o) return o
  if (import.meta.env.DEV) return 'http://localhost:5173'
  return ''
}

/** Absolute URL to the marketing home page. */
export function marketingHomeHref(): string {
  const base = marketingOrigin()
  if (!base) return '/'
  return `${base}/`
}
