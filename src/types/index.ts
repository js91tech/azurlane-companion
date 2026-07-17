export type Hull = string
export type Faction = string
export type Rarity = string

export type GearSlot = 'main' | 'secondary' | 'aa' | 'aux1' | 'aux2' | 'aux3'

export type GearCategory = string

export interface Ship {
  id: string
  wikiId?: string
  name: string
  nameJp?: string
  nameCn?: string
  hull: Hull
  hullLabel?: string
  faction: Faction
  rarity: Rarity
  rarityLabel?: string
  className?: string
  tags: string[]
  roles: string[]
  notes: string
  obtainedFrom?: string[]
  retrofit?: boolean
  thumbnail?: string
  portrait?: string
}

export interface Gear {
  id: string
  gameId?: string
  name: string
  category: GearCategory
  rarity: Rarity
  slots: GearSlot[]
  hulls: Hull[] | 'all'
  sources: GearSource[]
  notes: string
  priority: number
  type?: number
}

export interface GearSource {
  type: 'drop' | 'research' | 'shop' | 'event' | 'craft' | 'map' | 'core'
  detail: string
  difficulty?: string
}

export type StageMode = 'story' | 'event' | 'operation-siren' | 'hard'

export interface Stage {
  id: string
  mode: StageMode
  chapter: string
  name: string
  threat: 1 | 2 | 3 | 4 | 5
  enemyNotes: string
  recommendedPower: string
  tips: string[]
  sampleFleets: SampleFleet[]
}

export interface SampleFleet {
  label: string
  vanguard: string[]
  main: string[]
  notes: string
  minOwnedHint?: string
}

export interface InventoryState {
  ships: Record<string, { owned: boolean; level?: number; limitBroken?: boolean }>
  gear: Record<string, { owned: boolean; count: number; enhance?: number }>
  updatedAt: string
}

export interface GearRecommendation {
  shipId: string
  shipName: string
  slots: { slot: GearSlot; gearId: string; gearName: string; owned: boolean; reason: string }[]
  score: number
  missing: string[]
}

export interface FleetSuggestion {
  id: string
  name: string
  purpose: string
  vanguard: string[]
  main: string[]
  score: number
  ownedCount: number
  totalCount: number
  missing: string[]
  notes: string
}
