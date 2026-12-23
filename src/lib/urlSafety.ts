const SAFE_PROTOCOLS = new Set(['https:', 'http:', 'mailto:'])

/**
 * Validates any dynamic external or internal URL against an explicit protocol allowlist,
 * blocking javascript:, vbscript:, and unexpected data: URIs cleanly.
 */
export function sanitizeHref(rawHref: string | undefined | null): string {
  if (!rawHref) return '#'
  const trimmed = rawHref.trim()
  if (!trimmed) return '#'

  // Allow safe same-origin paths and fragment anchors
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed
  if (trimmed.startsWith('#')) return trimmed

  try {
    const parsed = new URL(trimmed)
    return SAFE_PROTOCOLS.has(parsed.protocol) ? trimmed : '#'
  } catch {
    return '#'
  }
}
