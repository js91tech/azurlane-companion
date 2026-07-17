import { gear } from '../data/catalog'
import { normalizeShipQuery } from './shipMatch'

export function parseNameList(raw: string): string[] {
  return raw
    .split(/[\n,;|]+/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export function matchGearName(query: string): {
  query: string
  gearId?: string
  gearName?: string
  status: 'matched' | 'ambiguous' | 'unmatched'
  candidates?: string[]
} {
  const cleaned = query.trim()
  if (!cleaned) return { query: cleaned, status: 'unmatched' }
  const q = normalizeShipQuery(cleaned)

  const scored = gear
    .map((g) => {
      const n = normalizeShipQuery(g.name)
      let score = 0
      if (n === q) score = 100
      else if (n.includes(q) || q.includes(n)) score = 80
      else if (n.split(' ').some((w) => w.length > 3 && q.includes(w))) score = 60
      return { g, score }
    })
    .filter((x) => x.score >= 60)
    .sort((a, b) => b.score - a.score || a.g.name.localeCompare(b.g.name))

  if (scored.length === 0) return { query: cleaned, status: 'unmatched' }
  const best = scored[0]
  const ties = scored.filter((x) => x.score === best.score)
  if (ties.length > 1 && best.score < 100) {
    return {
      query: cleaned,
      status: 'ambiguous',
      candidates: ties.slice(0, 6).map((t) => t.g.name),
    }
  }
  return {
    query: cleaned,
    gearId: best.g.id,
    gearName: best.g.name,
    status: 'matched',
  }
}

export function matchGearList(raw: string): {
  ids: string[]
  matched: string[]
  unmatched: string[]
  ambiguous: string[]
} {
  const ids: string[] = []
  const matched: string[] = []
  const unmatched: string[] = []
  const ambiguous: string[] = []
  const seen = new Set<string>()

  for (const name of parseNameList(raw)) {
    const r = matchGearName(name)
    if (r.status === 'matched' && r.gearId) {
      matched.push(r.gearName || name)
      if (!seen.has(r.gearId)) {
        seen.add(r.gearId)
        ids.push(r.gearId)
      }
    } else if (r.status === 'ambiguous') ambiguous.push(name)
    else unmatched.push(name)
  }
  return { ids, matched, unmatched, ambiguous }
}
