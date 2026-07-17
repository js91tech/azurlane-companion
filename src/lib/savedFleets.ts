import type { FleetGoal } from './fleetBuilder'

const KEY = 'alc-saved-fleets-v1'

export interface SavedFleet {
  id: string
  name: string
  goal: FleetGoal
  vanguard: string[]
  main: string[]
  notes: string
  updatedAt: string
}

export function loadSavedFleets(): SavedFleet[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as SavedFleet[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveSavedFleets(fleets: SavedFleet[]): void {
  localStorage.setItem(KEY, JSON.stringify(fleets))
}

export function upsertSavedFleet(fleet: SavedFleet): SavedFleet[] {
  const all = loadSavedFleets()
  const idx = all.findIndex((f) => f.id === fleet.id)
  if (idx >= 0) all[idx] = fleet
  else all.unshift(fleet)
  saveSavedFleets(all)
  return all
}

export function deleteSavedFleet(id: string): SavedFleet[] {
  const all = loadSavedFleets().filter((f) => f.id !== id)
  saveSavedFleets(all)
  return all
}
