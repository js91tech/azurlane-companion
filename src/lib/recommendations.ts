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

function ownsGear(inv: InventoryState, id: string): boolean {
  return Boolean(inv.gear[id]?.owned)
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

export function recommendGearForInventory(inv: InventoryState): GearRecommendation[] {
  const ownedShips = ships.filter((s) => ownsShip(inv, s.id))
  const pool =
    ownedShips.length > 0
      ? ownedShips.filter((s) => ['SSR', 'UR', 'Priority', 'Decisive'].includes(String(s.rarity))).slice(0, 40)
      : ships.filter((s) => s.rarity === 'UR' || s.rarity === 'SSR').slice(0, 12)

  const working = pool.length > 0 ? pool : ownedShips.slice(0, 24)

  return working
    .map((ship) => {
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
            const ownA = ownsGear(inv, a.id) ? 1 : 0
            const ownB = ownsGear(inv, b.id) ? 1 : 0
            if (ownA !== ownB) return ownB - ownA
            return b.priority - a.priority
          })

        const pick = candidates[0]
        if (!pick) continue
        const owned = ownsGear(inv, pick.id)
        if (owned) score += pick.priority
        else {
          score += pick.priority * 0.35
          missing.push(pick.name)
        }
        slots.push({
          slot,
          gearId: pick.id,
          gearName: pick.name,
          owned,
          reason: owned
            ? `Best owned ${pick.category} for ${ship.hull}`
            : `Target ${pick.category} — not in inventory yet`,
        })
      }

      return {
        shipId: ship.id,
        shipName: ship.name,
        slots,
        score,
        missing,
      }
    })
    .sort((a, b) => b.score - a.score)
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

export function getGear(id: string) {
  return gearById[id]
}
