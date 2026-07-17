import { gear, ships } from '../data/catalog'
import { evaluateStages, recommendGearForInventory } from './recommendations'
import { buildFleetFromInventory } from './fleetBuilder'
import type { InventoryState } from '../types'

export type ProgressChapter =
  | 'early' // ch 1-6
  | 'mid' // 7-10
  | 'late' // 11-13
  | 'endgame' // 14+ / hard / opsi

export interface ProgressTip {
  id: string
  title: string
  detail: string
  priority: 'high' | 'medium' | 'low'
}

export interface ProgressPlan {
  chapter: ProgressChapter
  title: string
  summary: string
  tips: ProgressTip[]
  nextStages: string[]
  focusFleet: string
  gearPriorities: string[]
}

const CHAPTER_META: Record<ProgressChapter, { title: string; summary: string }> = {
  early: {
    title: 'Early game (Ch. 1–6)',
    summary: 'Build a safe clear fleet, unlock research, and start collecting SR/SSR cores.',
  },
  mid: {
    title: 'Mid game (Ch. 7–10)',
    summary: 'Stabilize a gunboat + heal core, farm better guns/torps, and push hard modes.',
  },
  late: {
    title: 'Late story (Ch. 11–13)',
    summary: 'UR/SSR flagships and prototype gear matter. Prep OpSi and event EX fleets.',
  },
  endgame: {
    title: 'Endgame (Ch. 14+ / OpSi)',
    summary: 'Optimize gear copies, AA walls, and multiple specialized fleets.',
  },
}

export function buildProgressPlan(inv: InventoryState, chapter: ProgressChapter): ProgressPlan {
  const ownedShips = ships.filter((s) => inv.ships[s.id]?.owned)
  const ownedGear = gear.filter((g) => inv.gear[g.id]?.owned)
  const stages = evaluateStages(inv)
  const gearRecs = recommendGearForInventory(inv)
  const fleet = buildFleetFromInventory(
    inv,
    chapter === 'early' || chapter === 'mid' ? 'story' : chapter === 'endgame' ? 'boss' : 'opsi',
  )

  const tips: ProgressTip[] = []

  if (ownedShips.length < 20) {
    tips.push({
      id: 'log-dock',
      title: 'Log your dock',
      detail: 'Use screenshot import or checklist so recommendations use your real ships.',
      priority: 'high',
    })
  }

  if (ownedGear.length < 10) {
    tips.push({
      id: 'log-gear',
      title: 'Mark key gear you own',
      detail: 'Even rough counts unlock copy-aware fits (radars, guns, planes, aux).',
      priority: 'high',
    })
  }

  const missingTop = gearRecs
    .flatMap((r) => r.missing)
    .reduce<Record<string, number>>((acc, name) => {
      acc[name] = (acc[name] ?? 0) + 1
      return acc
    }, {})
  const topMissing = Object.entries(missingTop)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name]) => name)

  if (topMissing.length) {
    tips.push({
      id: 'gear-farm',
      title: 'Farm these gear upgrades next',
      detail: topMissing.join(', '),
      priority: 'high',
    })
  }

  const borderline = stages.filter((s) => s.canClear === 'borderline' || s.canClear === 'need-more')
  if (borderline.length) {
    tips.push({
      id: 'stages',
      title: 'Stages still needing ships',
      detail: borderline
        .slice(0, 4)
        .map((s) => `${s.stage.name} (${s.canClear})`)
        .join(' · '),
      priority: 'medium',
    })
  }

  if (chapter === 'early') {
    tips.push({
      id: 'heal',
      title: 'Keep a healer',
      detail: 'Unicorn / Perseus (or Vestal) makes story AFK much safer.',
      priority: 'high',
    })
    tips.push({
      id: 'research',
      title: 'Start research early',
      detail: 'PR ships and Gear Lab prototypes are long-term power spikes.',
      priority: 'medium',
    })
  }

  if (chapter === 'mid' || chapter === 'late') {
    tips.push({
      id: 'radar',
      title: 'SG Radar on gunboats',
      detail: 'Accuracy auxiliaries are cheap power for BB/CA/CL fleets.',
      priority: 'high',
    })
  }

  if (chapter === 'endgame') {
    tips.push({
      id: 'multi-fleet',
      title: 'Specialize fleets',
      detail: 'Keep separate boss, farm, AA, and OpSi fleets instead of one do-everything team.',
      priority: 'high',
    })
  }

  const nextStages = stages
    .filter((s) => {
      if (chapter === 'early') return s.stage.threat <= 2
      if (chapter === 'mid') return s.stage.threat === 3
      if (chapter === 'late') return s.stage.threat === 4
      return s.stage.threat >= 4
    })
    .slice(0, 4)
    .map((s) => `${s.stage.chapter} ${s.stage.name} — ${s.canClear}`)

  const meta = CHAPTER_META[chapter]
  return {
    chapter,
    title: meta.title,
    summary: meta.summary,
    tips: tips.sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 }
      return order[a.priority] - order[b.priority]
    }),
    nextStages,
    focusFleet: `${fleet.label}: ${[...fleet.vanguard, ...fleet.main].map((s) => s.name).join(', ') || 'add ships'}`,
    gearPriorities: topMissing,
  }
}
