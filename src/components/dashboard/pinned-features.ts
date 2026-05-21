const KEY = 'ultrasynk-pinned-features'

function read(): Set<string> {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return new Set()
    const arr = JSON.parse(raw) as unknown
    if (!Array.isArray(arr)) return new Set()
    return new Set(arr.filter((x): x is string => typeof x === 'string'))
  } catch {
    return new Set()
  }
}

function write(slugs: Set<string>) {
  sessionStorage.setItem(KEY, JSON.stringify([...slugs]))
}

export function isPinnedSlug(slug: string): boolean {
  return read().has(slug)
}

export function togglePinnedSlug(slug: string): boolean {
  const s = read()
  if (s.has(slug)) {
    s.delete(slug)
  } else {
    s.add(slug)
  }
  write(s)
  return s.has(slug)
}
