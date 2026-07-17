export interface FleetTemplate {
  id: string
  name: string
  purpose: string
  /** English ship names (resolved via catalog). */
  vanguard: string[]
  main: string[]
  notes: string
}

export const fleetTemplates: FleetTemplate[] = [
  {
    id: 'boss-gunboat',
    name: 'Boss Gunboat',
    purpose: 'Story / event bosses',
    vanguard: ['Unzen', 'Helena META', 'Shimakaze'],
    main: ['New Jersey', 'Musashi', 'Perseus'],
    notes: 'Maximize burst windows; Helena META debuffs gunboats.',
  },
  {
    id: 'aviation-farm',
    name: 'Aviation Farm',
    purpose: 'Event & story farming',
    vanguard: ['Belfast', 'San Diego', 'Kitakaze'],
    main: ['Shinano', 'Essex', 'Perseus'],
    notes: 'Oil-efficient pack clear with AA + heal. Prefer Muse San Diego if owned.',
  },
  {
    id: 'sakura-burst',
    name: 'Sakura Burst',
    purpose: 'Hard bosses',
    vanguard: ['Shimakaze', 'Kitakaze', 'Unzen'],
    main: ['Musashi', 'Hakuryuu', 'Shinano'],
    notes: 'Align torpedo and air skills on the boss.',
  },
  {
    id: 'opsi-general',
    name: 'OpSi Generalist',
    purpose: 'Operation Siren roaming',
    vanguard: ['Ägir', 'Helena META', 'Laffey II'],
    main: ['New Jersey', 'Shinano', 'Ulrich von Hutten'],
    notes: 'Flexible surface + air for mixed nodes.',
  },
  {
    id: 'safe-story',
    name: 'Safe Story Clear',
    purpose: 'Mid chapters / AFK',
    vanguard: ['Belfast', 'Cheshire', 'Kitakaze'],
    main: ['Enterprise', 'Richelieu', 'Unicorn'],
    notes: 'Forgiving sustain for progression.',
  },
  {
    id: 'aa-wall',
    name: 'AA Wall',
    purpose: 'Air-heavy maps',
    vanguard: ['San Diego', 'Laffey II', 'Belfast'],
    main: ['Essex', 'Shinano', 'New Jersey'],
    notes: 'Stack AA guns and Bofors-type aux.',
  },
  {
    id: 'ib-gunline',
    name: 'Iron Blood Gunline',
    purpose: 'Faction / general bossing',
    vanguard: ['Ägir', 'Helena META', 'Kitakaze'],
    main: ['Ulrich von Hutten', 'New Jersey', 'Perseus'],
    notes: 'Durable IB core with heal backup.',
  },
  {
    id: 'budget-starter',
    name: 'Budget Starter',
    purpose: 'Early–mid story',
    vanguard: ['Belfast', 'Kitakaze'],
    main: ['Enterprise', 'Unicorn'],
    notes: 'Works with common SR/SSR drops while you build up.',
  },
]
