import type { Faction, Gear, Hull, Rarity, Ship } from '../types'
import gearJson from './generated/gear.json'
import metaJson from './generated/meta.json'
import shipsJson from './generated/ships.json'

export const catalogMeta = metaJson as {
  shipCount: number
  gearCount: number
  builtAt: string
  sources: { ships: string; gear: string }
}

export const ships = shipsJson as Ship[]
export const gear = gearJson as Gear[]

export const shipById: Record<string, Ship> = Object.fromEntries(ships.map((s) => [s.id, s]))
export const gearById: Record<string, Gear> = Object.fromEntries(gear.map((g) => [g.id, g]))

export const shipByName: Record<string, Ship> = Object.fromEntries(
  ships.flatMap((s) => {
    const keys = [s.name, s.nameJp, s.nameCn]
      .filter((n): n is string => Boolean(n))
      .map((n) => n.toLowerCase())
    return keys.map((k) => [k, s] as const)
  }),
)

export function resolveShipRef(ref: string): Ship | undefined {
  if (shipById[ref]) return shipById[ref]
  const key = ref.trim().toLowerCase()
  return shipByName[key]
}

export const allHulls = [...new Set(ships.map((s) => s.hull))].sort() as Hull[]
export const allFactions = [...new Set(ships.map((s) => s.faction))].sort() as Faction[]
export const allRarities = [...new Set(ships.map((s) => s.rarity))] as Rarity[]
export const allGearCategories = [...new Set(gear.map((g) => g.category))].sort()
