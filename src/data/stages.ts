import type { Stage } from '../types'

export const stages: Stage[] = [
  {
    id: 'story-6-4',
    mode: 'story',
    chapter: 'Chapter 6',
    name: '6-4',
    threat: 2,
    enemyNotes: 'Mixed surface fleets; manageable air presence.',
    recommendedPower: 'Mid fleet — SSR cores + SR gear',
    tips: [
      'A smoke/heal vanguard makes this comfortable.',
      'Focus on leveling a BB + CV pair for later chapters.',
    ],
    sampleFleets: [
      {
        label: 'Safe clear',
        vanguard: ['Belfast', 'Kitakaze'],
        main: ['Enterprise', 'Richelieu', 'Unicorn'],
        notes: 'Keep one heal source in main or vanguard.',
      },
      {
        label: 'Budget gunboat',
        vanguard: ['Belfast', 'Cheshire', 'Kitakaze'],
        main: ['Enterprise', 'Littorio', 'Perseus'],
        notes: 'Perseus enables safer AFK clears.',
      },
    ],
  },
  {
    id: 'story-9-4',
    mode: 'story',
    chapter: 'Chapter 9',
    name: '9-4',
    threat: 3,
    enemyNotes: 'Harder bosses; AA starts mattering more.',
    recommendedPower: 'Solid SSR fleet + SR+/SSR gear',
    tips: [
      'Bring SG Radar on gunboats.',
      'Consider a dedicated AA CL if air nodes sting.',
    ],
    sampleFleets: [
      {
        label: 'Gunboat clear',
        vanguard: ['Belfast', 'Cheshire', 'Helena META'],
        main: ['New Jersey', 'Enterprise', 'Perseus'],
        notes: 'Helena META debuffs help NJ melt bosses.',
      },
    ],
  },
  {
    id: 'story-12-4',
    mode: 'story',
    chapter: 'Chapter 12',
    name: '12-4',
    threat: 4,
    enemyNotes: 'High pressure bosses; gear quality shows.',
    recommendedPower: 'UR/SSR flagships + prototype gear preferred',
    tips: [
      'Prioritize BB main gun and torpedo upgrades.',
      'Use heal CVL + tank CA for consistency.',
    ],
    sampleFleets: [
      {
        label: 'Modern clear',
        vanguard: ['Unzen', 'Shimakaze', 'Helena META'],
        main: ['New Jersey', 'Shinano', 'Perseus'],
        notes: 'If missing Unzen, Cheshire + Ägir work.',
      },
      {
        label: 'Sakura burst',
        vanguard: ['Shimakaze', 'Kitakaze', 'Unzen'],
        main: ['Musashi', 'Hakuryuu', 'Shinano'],
        notes: 'Align torpedo/air bursts on boss windows.',
      },
    ],
  },
  {
    id: 'story-14-4',
    mode: 'hard',
    chapter: 'Chapter 14 Hard',
    name: '14-4 Hard',
    threat: 5,
    enemyNotes: 'Endgame story pressure; mistakes are expensive.',
    recommendedPower: 'Fully geared UR cores',
    tips: [
      'Manual bossing recommended until comfortable.',
      'Stack AA for air phases; do not skimp on radar.',
    ],
    sampleFleets: [
      {
        label: 'Meta gunboat',
        vanguard: ['Ägir', 'Unzen', 'Helena META'],
        main: ['New Jersey', 'Musashi', 'Shinano'],
        notes: 'Swap in San Diego if AA is the bottleneck.',
      },
    ],
  },
  {
    id: 'event-boss-ex',
    mode: 'event',
    chapter: 'Limited Event',
    name: 'Event EX / SP Boss',
    threat: 5,
    enemyNotes: 'Rotating event bosses — usually burst + sustain checks.',
    recommendedPower: 'Best bossing fleet available',
    tips: [
      'Check event mechanics (shields, air, suicide boats).',
      'Farm SP maps with a cheap second fleet once EX is cleared.',
    ],
    sampleFleets: [
      {
        label: 'Boss delete',
        vanguard: ['Shimakaze', 'Unzen', 'Helena META'],
        main: ['New Jersey', 'Hakuryuu', 'Perseus'],
        notes: 'Adjust faction buffs to match the event banner ships.',
      },
      {
        label: 'Safe SP farm',
        vanguard: ['Belfast', 'Cheshire', 'Kitakaze'],
        main: ['Enterprise', 'Essex', 'Unicorn'],
        notes: 'Oil-efficient farming after clearing EX.',
      },
    ],
  },
  {
    id: 'event-farm-d3',
    mode: 'event',
    chapter: 'Limited Event',
    name: 'Event D3 / Farm Map',
    threat: 3,
    enemyNotes: 'Standard event farm — balance clear speed vs oil.',
    recommendedPower: 'One strong farm fleet',
    tips: [
      'Prefer AoE / aviation for pack clear speed.',
      'Keep a healer if you AFK overnight.',
    ],
    sampleFleets: [
      {
        label: 'Aviation farm',
        vanguard: ['Belfast', 'San Diego', 'Kitakaze'],
        main: ['Shinano', 'Essex', 'Perseus'],
        notes: 'Strong clear speed with comfortable sustain.',
      },
    ],
  },
  {
    id: 'opsi-safe',
    mode: 'operation-siren',
    chapter: 'Operation Siren',
    name: 'Safe / Contested zones',
    threat: 3,
    enemyNotes: 'Node variety; bring flexible AA and surface DPS.',
    recommendedPower: '2–3 decent fleets + sub fleet',
    tips: [
      'Keep a sub fleet for hunting / special nodes.',
      'Move Ascension / Adaptive with radar-ready gunboats.',
    ],
    sampleFleets: [
      {
        label: 'OpSi surface',
        vanguard: ['Cheshire', 'Helena META', 'Laffey II'],
        main: ['New Jersey', 'Shinano', 'Perseus'],
        notes: 'Generalist OpSi clearer.',
      },
      {
        label: 'Sub support',
        vanguard: ['Albacore', 'U-47'],
        main: [],
        notes: 'Park on hunt nodes / assist as needed.',
      },
    ],
  },
  {
    id: 'opsi-danger',
    mode: 'operation-siren',
    chapter: 'Operation Siren',
    name: 'Danger / Stronghold',
    threat: 5,
    enemyNotes: 'High threat Siren fleets; gear and limit breaks matter.',
    recommendedPower: 'Best available UR fleets',
    tips: [
      'Scout threat levels before committing AP.',
      'Bring AA-heavy comps for air strongholds.',
    ],
    sampleFleets: [
      {
        label: 'Stronghold push',
        vanguard: ['Ägir', 'Unzen', 'San Diego'],
        main: ['Musashi', 'Hakuryuu', 'Ulrich von Hutten'],
        notes: 'Manual recommended on first clears.',
      },
      {
        label: 'AA focused',
        vanguard: ['San Diego', 'Laffey II', 'Belfast'],
        main: ['Shinano', 'Essex', 'New Jersey'],
        notes: 'For air-heavy danger zones.',
      },
    ],
  },
]

export const stageById = Object.fromEntries(stages.map((s) => [s.id, s]))
