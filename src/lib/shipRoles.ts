import type { Ship } from '../types'
import type { FleetGoal } from './fleetBuilder'

/** Role tags inferred from name/hull for smarter fleet & gear scoring. */
export type ShipRole = 'boss-dps' | 'mob-clear' | 'tank' | 'aa' | 'healer' | 'support' | 'sub'

const ROLE_PATTERNS: { role: ShipRole; re: RegExp; weight: number }[] = [
  { role: 'healer', re: /perseus|unicorn|vestal|akashi|amagi\(cv\)|houshou/i, weight: 10 },
  { role: 'aa', re: /san diego|atlanta|juneau|laffey ii|reno|seattle|cheshire/i, weight: 9 },
  { role: 'support', re: /helena meta|helena|ning hai|ping hai|aurora|sheffield/i, weight: 9 },
  {
    role: 'boss-dps',
    re: /new jersey|musashi|shinano|hakuryuu|shimakaze|unzen|ulrich|ägir|agir|richelieu|bismarck|fdg|friedrich|vanguard|howe|monarch|drake|plymouth|kronstadt|kronshtadt|brest|chateaurenault/i,
    weight: 10,
  },
  {
    role: 'mob-clear',
    re: /belfast|enterprise|essex|kitakaze|formidable|illustrious|yorktown|hornet|eagle|implacable|hakuryuu/i,
    weight: 8,
  },
  { role: 'tank', re: /cheshire|azuma|ägir|agir|unzen|bremerton|baltimore|portland|indianapolis/i, weight: 8 },
  { role: 'sub', re: /albacore|u-47|u-81|u-96|u-101|i-13|i-19|i-26|i-168|cavalla|bluegill/i, weight: 7 },
]

const GOAL_ROLE_BONUS: Record<FleetGoal, Partial<Record<ShipRole, number>>> = {
  story: { 'boss-dps': 4, healer: 5, tank: 3, support: 3, 'mob-clear': 2 },
  boss: { 'boss-dps': 8, support: 6, healer: 5, tank: 3 },
  mob: { 'mob-clear': 7, healer: 5, aa: 3, tank: 2 },
  'event-farm': { 'mob-clear': 7, healer: 6, aa: 2 },
  'low-oil': { 'mob-clear': 5, healer: 4, aa: 2 },
  aa: { aa: 9, 'mob-clear': 2, healer: 3 },
  opsi: { 'boss-dps': 5, healer: 5, aa: 4, support: 4, tank: 3, sub: 4 },
}

const RARITY_SCORE: Record<string, number> = {
  N: 1,
  R: 2,
  SR: 4,
  SSR: 7,
  UR: 10,
  Priority: 8,
  Decisive: 10,
}

export function inferRoles(ship: Ship): { role: ShipRole; weight: number }[] {
  const hits: { role: ShipRole; weight: number }[] = []
  for (const p of ROLE_PATTERNS) {
    if (p.re.test(ship.name)) hits.push({ role: p.role, weight: p.weight })
  }
  // Hull-based soft roles
  if (['BB', 'BC', 'CB'].includes(ship.hull) && !hits.some((h) => h.role === 'boss-dps')) {
    hits.push({ role: 'boss-dps', weight: 4 })
  }
  if (['CV', 'CVL'].includes(ship.hull) && !hits.some((h) => h.role === 'mob-clear')) {
    hits.push({ role: 'mob-clear', weight: 4 })
  }
  if (ship.hull === 'CL' && !hits.some((h) => h.role === 'aa' || h.role === 'support')) {
    hits.push({ role: 'support', weight: 3 })
  }
  if (['SS', 'SSV'].includes(ship.hull)) hits.push({ role: 'sub', weight: 6 })
  return hits
}

export function scoreShipForGoal(ship: Ship, goal: FleetGoal): number {
  let score = RARITY_SCORE[String(ship.rarity)] ?? 3
  const roles = inferRoles(ship)
  const bonuses = GOAL_ROLE_BONUS[goal] ?? {}
  for (const r of roles) {
    score += (bonuses[r.role] ?? 0) * (r.weight / 10)
  }
  return score
}

export function primaryRole(ship: Ship): ShipRole | 'flex' {
  const roles = inferRoles(ship).sort((a, b) => b.weight - a.weight)
  return roles[0]?.role ?? 'flex'
}
