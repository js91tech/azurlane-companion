import { ships } from '../data/catalog'
import { scoreShipForGoal } from './shipRoles'
import type { Hull, InventoryState, Ship } from '../types'

export type FleetGoal =
  | 'story'
  | 'boss'
  | 'mob'
  | 'opsi'
  | 'event-farm'
  | 'aa'
  | 'low-oil'

export interface BuiltFleet {
  goal: FleetGoal
  label: string
  vanguard: Ship[]
  main: Ship[]
  score: number
  notes: string
  substitutes: { role: string; picks: Ship[] }[]
}

function ownedShips(inv: InventoryState): Ship[] {
  return ships.filter((s) => inv.ships[s.id]?.owned)
}

function pickBest(
  pool: Ship[],
  hulls: Hull[],
  count: number,
  goal: FleetGoal,
  used: Set<string>,
): Ship[] {
  return pool
    .filter((s) => hulls.includes(s.hull) && !used.has(s.id))
    .sort(
      (a, b) =>
        scoreShipForGoal(b, goal) - scoreShipForGoal(a, goal) || a.name.localeCompare(b.name),
    )
    .slice(0, count)
}

const GOAL_META: Record<FleetGoal, { label: string; notes: string }> = {
  story: {
    label: 'Story clear',
    notes: 'Balanced gunboat + heal for chapter progression.',
  },
  boss: {
    label: 'Boss / EX',
    notes: 'High burst flagships with sustain for tough bosses.',
  },
  mob: {
    label: 'Mob clear',
    notes: 'AoE / aviation focused for clearing packs.',
  },
  opsi: {
    label: 'Operation Siren',
    notes: 'Flexible surface + air for mixed OpSi nodes.',
  },
  'event-farm': {
    label: 'Event farm',
    notes: 'Oil-aware farming fleet with heal for AFK.',
  },
  aa: {
    label: 'AA wall',
    notes: 'Anti-air heavy for air maps and strongholds.',
  },
  'low-oil': {
    label: 'Low oil',
    notes: 'Cheaper hulls for grinding while saving oil.',
  },
}

export function buildFleetFromInventory(inv: InventoryState, goal: FleetGoal): BuiltFleet {
  const pool = ownedShips(inv)
  const used = new Set<string>()
  const meta = GOAL_META[goal]

  const vgHulls: Hull[] =
    goal === 'aa'
      ? ['CL', 'DD', 'CA']
      : goal === 'low-oil'
        ? ['DD', 'CL', 'CA']
        : ['CA', 'CB', 'CL', 'DD']

  const mainHulls: Hull[] =
    goal === 'aa'
      ? ['CV', 'CVL', 'BB', 'BC']
      : goal === 'mob' || goal === 'event-farm'
        ? ['CV', 'CVL', 'BB', 'BC']
        : ['BB', 'BC', 'CV', 'CVL', 'BBV']

  const vanguard = pickBest(pool, vgHulls, 3, goal, used)
  vanguard.forEach((s) => used.add(s.id))

  const healers = pool
    .filter((s) => !used.has(s.id) && /perseus|unicorn|vestal/i.test(s.name))
    .sort((a, b) => scoreShipForGoal(b, goal) - scoreShipForGoal(a, goal))
  const main: Ship[] = []
  if (healers[0] && (goal === 'story' || goal === 'event-farm' || goal === 'mob' || goal === 'opsi')) {
    main.push(healers[0])
    used.add(healers[0].id)
  }
  const restMain = pickBest(pool, mainHulls, 3 - main.length, goal, used)
  restMain.forEach((s) => {
    main.push(s)
    used.add(s.id)
  })

  const score =
    [...vanguard, ...main].reduce((sum, s) => sum + scoreShipForGoal(s, goal), 0) +
    (vanguard.length + main.length) * 2

  const substitutes = [
    {
      role: 'Vanguard backups',
      picks: pickBest(pool, vgHulls, 3, goal, used),
    },
    {
      role: 'Main backups',
      picks: pickBest(
        pool,
        mainHulls,
        3,
        goal,
        new Set([...used, ...pickBest(pool, vgHulls, 3, goal, used).map((s) => s.id)]),
      ),
    },
  ]

  return {
    goal,
    label: meta.label,
    vanguard,
    main,
    score,
    notes:
      pool.length < 4 ? 'Log more ships in Inventory for better builds.' : meta.notes,
    substitutes: substitutes.filter((s) => s.picks.length > 0),
  }
}

export function buildAllGoalFleets(inv: InventoryState): BuiltFleet[] {
  const goals: FleetGoal[] = ['story', 'boss', 'mob', 'opsi', 'event-farm', 'aa', 'low-oil']
  return goals.map((g) => buildFleetFromInventory(inv, g)).sort((a, b) => b.score - a.score)
}

export function estimateOil(vanguard: Ship[], main: Ship[]): number {
  // Rough relative oil cost — not exact game formula
  const hullCost: Record<string, number> = {
    DD: 1,
    CL: 1.2,
    CA: 1.5,
    CB: 1.7,
    BB: 2.2,
    BC: 2.1,
    BBV: 2.2,
    CV: 2.4,
    CVL: 1.8,
    SS: 1.1,
    SSV: 1.2,
    AR: 1.3,
    BM: 1.6,
    AE: 1.2,
  }
  return Math.round(
    [...vanguard, ...main].reduce((sum, s) => sum + (hullCost[s.hull] ?? 1.5) * 10, 0),
  )
}
