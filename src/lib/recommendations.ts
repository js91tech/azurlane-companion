import { fleetTemplates } from '../data/fleets'
import { gear, gearById, resolveShipRef, ships } from '../data/catalog'
import { stages } from '../data/stages'
import type {
  FleetSuggestion,
  GearRecommendation,
  GearSlot,
  Hull,
  InventoryState,
  Stage,
} from '../types'

const SLOT_ORDER: GearSlot[] = ['main', 'secondary', 'aa', 'aux1', 'aux2']

function ownsShip(inv: InventoryState, ref: string): boolean {
  const ship = resolveShipRef(ref)
  if (!ship) return false
  return Boolean(inv.ships[ship.id]?.owned)
}

function gearCount(inv: InventoryState, id: string): number {
  const e = inv.gear[id]
  if (!e?.owned) return 0
  return Math.max(1, e.count || 1)
}

function gearFitsHull(hull: Hull, gearHulls: Hull[] | 'all'): boolean {
  return gearHulls === 'all' || gearHulls.includes(hull)
}

function preferredCategories(hull: Hull): Record<string, string[]> {
  switch (hull) {
    case 'BB':
    case 'BC':
    case 'BBV':
      return {
        main: ['BB Gun'],
        secondary: ['AA Gun', 'DD Gun'],
        aa: ['AA Gun'],
        aux1: ['Auxiliary'],
        aux2: ['Auxiliary'],
      }
    case 'CV':
    case 'CVL':
      return {
        main: ['Fighter', 'Dive Bomber', 'Torpedo Bomber'],
        secondary: ['Dive Bomber', 'Torpedo Bomber', 'Fighter'],
        aa: ['AA Gun'],
        aux1: ['Auxiliary'],
        aux2: ['Auxiliary'],
      }
    case 'CA':
    case 'CB':
      return {
        main: ['CA Gun', 'CB Gun'],
        secondary: ['Torpedo', 'AA Gun'],
        aa: ['AA Gun'],
        aux1: ['Auxiliary'],
        aux2: ['Auxiliary'],
      }
    case 'CL':
      return {
        main: ['CL Gun'],
        secondary: ['Torpedo', 'AA Gun'],
        aa: ['AA Gun'],
        aux1: ['Auxiliary'],
        aux2: ['Auxiliary'],
      }
    case 'DD':
      return {
        main: ['DD Gun', 'Torpedo'],
        secondary: ['Torpedo', 'AA Gun'],
        aa: ['AA Gun'],
        aux1: ['Auxiliary'],
        aux2: ['Auxiliary'],
      }
    case 'SS':
    case 'SSV':
      return {
        main: ['Torpedo', 'Sub Torpedo'],
        secondary: ['Torpedo', 'Sub Torpedo'],
        aa: ['AA Gun'],
        aux1: ['Auxiliary'],
        aux2: ['Auxiliary'],
      }
    default:
      return {
        main: ['Auxiliary'],
        secondary: ['AA Gun'],
        aa: ['AA Gun'],
        aux1: ['Auxiliary'],
        aux2: ['Auxiliary'],
      }
  }
}

function labelShip(ref: string): string {
  return resolveShipRef(ref)?.name ?? ref
}

function shipPriority(ship: { rarity: string; name: string }): number {
  const r: Record<string, number> = { UR: 10, Decisive: 10, Priority: 8, SSR: 7, SR: 4, R: 2, N: 1 }
  let s = r[String(ship.rarity)] ?? 3
  if (/new jersey|musashi|shinano|shimakaze|helena meta|perseus/i.test(ship.name)) s += 3
  return s
}

/** Copy-aware gear fits: each owned gear copy can only be assigned once across ships. */
export function recommendGearForInventory(inv: InventoryState): GearRecommendation[] {
  const ownedShips = ships.filter((s) => ownsShip(inv, s.id))
  const pool =
    ownedShips.length > 0
      ? [...ownedShips].sort((a, b) => shipPriority(b) - shipPriority(a)).slice(0, 48)
      : ships.filter((s) => s.rarity === 'UR' || s.rarity === 'SSR').slice(0, 12)

  const working = pool.length > 0 ? pool : ownedShips.slice(0, 24)
  const remaining = new Map<string, number>()
  for (const g of gear) {
    const c = gearCount(inv, g.id)
    if (c > 0) remaining.set(g.id, c)
  }

  const results: GearRecommendation[] = []

  for (const ship of working) {
    const prefs = preferredCategories(ship.hull)
    const slots: GearRecommendation['slots'] = []
    const missing: string[] = []
    let score = 0

    for (const slot of SLOT_ORDER) {
      const cats = prefs[slot]
      if (!cats) continue

      const candidates = gear
        .filter((g) => g.slots.includes(slot) && cats.includes(g.category) && gearFitsHull(ship.hull, g.hulls))
        .sort((a, b) => {
          const leftA = remaining.get(a.id) ?? 0
          const leftB = remaining.get(b.id) ?? 0
          const availA = leftA > 0 ? 1 : 0
          const availB = leftB > 0 ? 1 : 0
          if (availA !== availB) return availB - availA
          return b.priority - a.priority
        })

      const ownedPick = candidates.find((g) => (remaining.get(g.id) ?? 0) > 0)
      const ideal = candidates[0]
      const pick = ownedPick ?? ideal
      if (!pick) continue

      const copiesLeft = remaining.get(pick.id) ?? 0
      const owned = copiesLeft > 0
      if (owned) {
        remaining.set(pick.id, copiesLeft - 1)
        score += pick.priority
        slots.push({
          slot,
          gearId: pick.id,
          gearName: pick.name,
          owned: true,
          reason: `Assigned owned copy (${copiesLeft}→${copiesLeft - 1} left) · ${pick.category}`,
        })
      } else {
        score += pick.priority * 0.3
        missing.push(pick.name)
        slots.push({
          slot,
          gearId: pick.id,
          gearName: pick.name,
          owned: false,
          reason: `Need another ${pick.category} — no free copy in inventory`,
        })
      }
    }

    results.push({
      shipId: ship.id,
      shipName: ship.name,
      slots,
      score,
      missing,
    })
  }

  return results.sort((a, b) => b.score - a.score)
}

export function suggestFleets(inv: InventoryState): FleetSuggestion[] {
  return fleetTemplates
    .map((tpl) => {
      const all = [...tpl.vanguard, ...tpl.main]
      const missing = all.filter((ref) => !ownsShip(inv, ref)).map(labelShip)
      const ownedCount = all.length - missing.length
      const coverage = all.length === 0 ? 0 : ownedCount / all.length
      const score = Math.round(coverage * 100)

      return {
        id: tpl.id,
        name: tpl.name,
        purpose: tpl.purpose,
        vanguard: tpl.vanguard,
        main: tpl.main,
        score,
        ownedCount,
        totalCount: all.length,
        missing,
        notes: tpl.notes,
      }
    })
    .sort((a, b) => b.score - a.score || b.ownedCount - a.ownedCount)
}

export interface StageClearResult {
  stage: Stage
  bestFleetLabel: string
  coverage: number
  ownedCount: number
  totalCount: number
  missing: string[]
  canClear: 'likely' | 'borderline' | 'need-more'
  tips: string[]
}

export function evaluateStages(inv: InventoryState): StageClearResult[] {
  return stages
    .map((stage) => {
      const evaluations = stage.sampleFleets.map((fleet) => {
        const all = [...fleet.vanguard, ...fleet.main]
        const missing = all.filter((ref) => !ownsShip(inv, ref)).map(labelShip)
        const ownedCount = all.length - missing.length
        const coverage = all.length === 0 ? 0 : ownedCount / all.length
        return { fleet, missing, ownedCount, totalCount: all.length, coverage }
      })

      const best = evaluations.sort((a, b) => b.coverage - a.coverage)[0]
      let canClear: StageClearResult['canClear'] = 'need-more'
      if (best.coverage >= 0.75) canClear = 'likely'
      else if (best.coverage >= 0.45) canClear = 'borderline'

      if (stage.threat >= 5 && canClear === 'likely' && best.coverage < 0.9) {
        canClear = 'borderline'
      }

      return {
        stage,
        bestFleetLabel: best.fleet.label,
        coverage: best.coverage,
        ownedCount: best.ownedCount,
        totalCount: best.totalCount,
        missing: best.missing,
        canClear,
        tips: stage.tips,
      }
    })
    .sort((a, b) => a.stage.threat - b.stage.threat)
}

export function searchGear(query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return gear
  return gear.filter(
    (g) =>
      g.name.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q) ||
      g.sources.some((s) => s.detail.toLowerCase().includes(q)),
  )
}

export function searchShips(query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return ships
  return ships.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.hull.toLowerCase().includes(q) ||
      s.faction.toLowerCase().includes(q) ||
      (s.nameJp || '').toLowerCase().includes(q),
  )
}

export function getGear(id: string) {
  return gearById[id]
}
