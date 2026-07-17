import { ships } from '../data/catalog'

/** Normalize names for fuzzy matching (paste lists, aliases). */
export function normalizeShipQuery(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/µ|μ/g, 'mu')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s\-./]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const ALIASES: Record<string, string> = {
  nj: 'new jersey',
  sandy: 'san diego',
  enty: 'enterprise',
  'enterprise eu': 'enterprise',
  shima: 'shimakaze',
  uvh: 'ulrich von hutten',
  hutten: 'ulrich von hutten',
  aegir: 'agir',
  agir: 'agir',
}

export function parseNameList(raw: string): string[] {
  return raw
    .split(/[\n,;|]+/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export interface MatchResult {
  query: string
  shipId?: string
  shipName?: string
  status: 'matched' | 'ambiguous' | 'unmatched'
  candidates?: string[]
}

function scoreName(query: string, name: string): number {
  const q = normalizeShipQuery(query)
  const n = normalizeShipQuery(name)
  if (!q || !n) return 0
  if (q === n) return 100
  if (n.startsWith(q) || q.startsWith(n)) return 90
  if (n.includes(q) || q.includes(n)) return 75
  return 0
}

export function matchShipName(query: string): MatchResult {
  const cleaned = query.trim()
  if (!cleaned) return { query: cleaned, status: 'unmatched' }

  let q = normalizeShipQuery(cleaned)
  if (ALIASES[q]) q = ALIASES[q]

  const scored = ships
    .map((s) => ({
      ship: s,
      score: Math.max(
        scoreName(q, s.name),
        s.nameJp ? scoreName(q, s.nameJp) : 0,
        s.nameCn ? scoreName(q, s.nameCn) : 0,
      ),
    }))
    .filter((x) => x.score >= 75)
    .sort((a, b) => b.score - a.score || a.ship.name.localeCompare(b.ship.name))

  if (scored.length === 0) return { query: cleaned, status: 'unmatched' }

  const best = scored[0]
  const ties = scored.filter((x) => x.score === best.score)
  if (ties.length > 1 && best.score < 100) {
    return {
      query: cleaned,
      status: 'ambiguous',
      candidates: ties.slice(0, 6).map((t) => t.ship.name),
    }
  }

  return {
    query: cleaned,
    shipId: best.ship.id,
    shipName: best.ship.name,
    status: 'matched',
  }
}

export function matchNameList(raw: string): {
  matched: MatchResult[]
  ambiguous: MatchResult[]
  unmatched: MatchResult[]
  ids: string[]
} {
  const matched: MatchResult[] = []
  const ambiguous: MatchResult[] = []
  const unmatched: MatchResult[] = []
  const ids: string[] = []
  const seen = new Set<string>()

  for (const name of parseNameList(raw)) {
    const result = matchShipName(name)
    if (result.status === 'matched' && result.shipId) {
      matched.push(result)
      if (!seen.has(result.shipId)) {
        seen.add(result.shipId)
        ids.push(result.shipId)
      }
    } else if (result.status === 'ambiguous') {
      ambiguous.push(result)
    } else {
      unmatched.push(result)
    }
  }

  return { matched, ambiguous, unmatched, ids }
}

/** Find catalog ships mentioned inside free OCR / dump text. */
export function findShipsInText(rawText: string): {
  ids: string[]
  names: string[]
  hits: { id: string; name: string; via: string }[]
} {
  const hay = ` ${normalizeShipQuery(rawText)} `
  if (hay.trim().length < 2) return { ids: [], names: [], hits: [] }

  const candidates = ships
    .map((s) => ({
      ship: s,
      keys: [s.name, s.nameJp, s.nameCn]
        .filter((n): n is string => Boolean(n))
        .map((n) => normalizeShipQuery(n))
        .filter((n) => n.length >= 3),
    }))
    .filter((c) => c.keys.length > 0)
    .sort((a, b) => Math.max(...b.keys.map((k) => k.length)) - Math.max(...a.keys.map((k) => k.length)))

  const hits: { id: string; name: string; via: string }[] = []
  const seen = new Set<string>()

  for (const c of candidates) {
    for (const key of c.keys) {
      const needle = ` ${key} `
      if (hay.includes(needle) && !seen.has(c.ship.id)) {
        seen.add(c.ship.id)
        hits.push({ id: c.ship.id, name: c.ship.name, via: key })
        break
      }
    }
  }

  const lines = rawText
    .split(/\r?\n|[,|;]/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 3 && l.length <= 40)

  for (const line of lines) {
    const result = matchShipName(line)
    if (result.status === 'matched' && result.shipId && !seen.has(result.shipId)) {
      seen.add(result.shipId)
      hits.push({ id: result.shipId, name: result.shipName || line, via: line })
    }
  }

  return {
    ids: hits.map((h) => h.id),
    names: hits.map((h) => h.name),
    hits,
  }
}
