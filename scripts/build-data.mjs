/**
 * Builds compact ship/gear catalogs from downloaded raw JSON.
 * Run: node scripts/build-data.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'src', 'data', 'generated')
mkdirSync(outDir, { recursive: true })

const HULL_MAP = {
  Destroyer: 'DD',
  'Light Cruiser': 'CL',
  'Heavy Cruiser': 'CA',
  Battleship: 'BB',
  Battlecruiser: 'BC',
  'Aircraft Carrier': 'CV',
  'Light Carrier': 'CVL',
  'Light Aircraft Carrier': 'CVL',
  Submarine: 'SS',
  Repair: 'AR',
  'Repair Ship': 'AR',
  Monitor: 'BM',
  'Large Cruiser': 'CB',
  'Aviation Battleship': 'BBV',
  'Aviation Submarine': 'SSV',
  'Munition Ship': 'AE',
  'Sailing Frigate': 'IX',
}

const RARITY_MAP = {
  Normal: 'N',
  Common: 'N',
  Rare: 'R',
  Elite: 'SR',
  'Super Rare': 'SSR',
  'Ultra Rare': 'UR',
  Priority: 'Priority',
  Decisive: 'Decisive',
  Legendary: 'UR',
}

const EQUIP_TYPE = {
  1: 'DD Gun',
  2: 'CL Gun',
  3: 'CA Gun',
  4: 'BB Gun',
  5: 'Torpedo',
  6: 'AA Gun',
  7: 'Fighter',
  8: 'Torpedo Bomber',
  9: 'Dive Bomber',
  10: 'Auxiliary',
  11: 'CB Gun',
  12: 'Seaplane',
  13: 'Sub Torpedo',
  14: 'ASW',
  15: 'ASW Aircraft',
  17: 'Cargo',
  18: 'ASW Helicopter',
  20: 'Missile',
  21: 'Time Fuse AA',
}

const RARITY_NUM = { 2: 'N', 3: 'R', 4: 'SR', 5: 'SSR', 6: 'UR' }

function slug(name) {
  return String(name)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/µ|μ/g, 'mu')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function cleanName(name) {
  return String(name || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function slotsForType(type) {
  switch (type) {
    case 1:
    case 2:
    case 3:
    case 4:
    case 11:
      return ['main']
    case 5:
    case 13:
      return ['secondary', 'main']
    case 6:
    case 21:
      return ['aa', 'secondary']
    case 7:
    case 8:
    case 9:
    case 12:
    case 15:
      return ['main', 'secondary']
    default:
      return ['aux1', 'aux2', 'aux3']
  }
}

function hullsForType(type) {
  switch (type) {
    case 1:
      return ['DD', 'AE']
    case 2:
      return ['CL']
    case 3:
      return ['CA']
    case 4:
      return ['BB', 'BC', 'BBV', 'BM']
    case 5:
      return ['DD', 'CL', 'CA', 'SS', 'SSV']
    case 6:
    case 21:
      return 'all'
    case 7:
    case 8:
    case 9:
    case 12:
    case 15:
      return ['CV', 'CVL', 'BBV']
    case 11:
      return ['CB']
    case 13:
      return ['SS', 'SSV']
    default:
      return 'all'
  }
}

function priorityFor(type, rarity) {
  const base = { N: 20, R: 40, SR: 60, SSR: 80, UR: 95, Priority: 85, Decisive: 95 }[rarity] ?? 50
  const boost = [4, 5, 7, 8, 9, 10].includes(type) ? 5 : 0
  return Math.min(99, base + boost)
}

function normalizeHull(hullType) {
  const raw = cleanName(hullType)
  return HULL_MAP[raw] || 'Other'
}

function mapShip(s) {
  const name = cleanName(s.names?.en || s.names?.code || s.id)
  if (!name) return null
  const hullRaw = cleanName(s.hullType || '')
  const sources = []
  if (s.obtainedFrom?.obtainedFrom) sources.push(String(s.obtainedFrom.obtainedFrom))
  if (Array.isArray(s.obtainedFrom?.fromMaps) && s.obtainedFrom.fromMaps.length) {
    sources.push(`Maps: ${s.obtainedFrom.fromMaps.join(', ')}`)
  }
  const skin = Array.isArray(s.skins) ? s.skins[0] : null
  const portrait =
    skin?.image ||
    skin?.images?.default ||
    skin?.chibi ||
    ''
  return {
    wikiId: String(s.id),
    name,
    nameJp: cleanName(s.names?.jp),
    nameCn: cleanName(s.names?.cn),
    hull: normalizeHull(hullRaw),
    hullLabel: hullRaw || normalizeHull(hullRaw),
    faction: cleanName(s.nationality) || 'Other',
    rarity: RARITY_MAP[s.rarity] || s.rarity || 'R',
    rarityLabel: s.rarity || '',
    className: cleanName(s.class),
    tags: [],
    roles: [],
    notes: sources.join(' · '),
    obtainedFrom: sources,
    retrofit: Boolean(s.retrofit),
    thumbnail: s.thumbnail || '',
    portrait: portrait || s.thumbnail || '',
  }
}

const lycoris = JSON.parse(readFileSync(join(root, 'scripts', 'raw-ships.json'), 'utf8'))
const azurapi = JSON.parse(readFileSync(join(root, 'scripts', 'raw-ships-azurapi.json'), 'utf8'))
const lycoArr = (Array.isArray(lycoris) ? lycoris : Object.values(lycoris)).map(mapShip).filter(Boolean)
const azurArr = (Array.isArray(azurapi) ? azurapi : Object.values(azurapi)).map(mapShip).filter(Boolean)

const byName = new Map()
for (const s of lycoArr) byName.set(s.name.toLowerCase(), s)
for (const s of azurArr) {
  const key = s.name.toLowerCase()
  const prev = byName.get(key)
  if (!prev) {
    byName.set(key, s)
    continue
  }
  // Prefer whichever source has art
  byName.set(key, {
    ...prev,
    ...s,
    thumbnail: prev.thumbnail || s.thumbnail,
    portrait: prev.portrait || s.portrait,
    obtainedFrom: prev.obtainedFrom?.length ? prev.obtainedFrom : s.obtainedFrom,
    notes: prev.notes || s.notes,
  })
}

const seenSlugs = new Map()
const ships = [...byName.values()]
  .map((s) => {
    let id = slug(s.name)
    if (!id) id = `ship-${s.wikiId}`
    if (seenSlugs.has(id)) id = `${id}-${s.wikiId}`
    seenSlugs.set(id, true)
    return { id, ...s }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

const rawEquip = JSON.parse(readFileSync(join(root, 'scripts', 'raw-equip-fernando.json'), 'utf8'))
let azurEquip = []
try {
  const rawAz = JSON.parse(readFileSync(join(root, 'scripts', 'raw-equipments.json'), 'utf8'))
  azurEquip = Array.isArray(rawAz) ? rawAz : Object.values(rawAz)
} catch {
  azurEquip = []
}

const azurByName = new Map()
for (const g of azurEquip) {
  const n = cleanName(g.names?.en || g.names?.code)
  if (n) azurByName.set(n.toLowerCase(), g)
}

const gear = []
const gearSlugs = new Map()

for (const [rawId, e] of Object.entries(rawEquip)) {
  const name = cleanName(e?.name)
  if (!name) continue

  let id = slug(name)
  if (gearSlugs.has(id)) id = `${id}-${rawId}`
  gearSlugs.set(id, true)

  const type = Number(e.type) || 10
  const rarity = RARITY_NUM[e.rarity] || 'R'
  const category = EQUIP_TYPE[type] || `Type ${type}`
  const az = azurByName.get(name.toLowerCase())
  const obtained = az?.misc?.obtainedFrom ? String(az.misc.obtainedFrom) : ''
  const notes = [e.desc ? String(e.desc).split('\n')[0].slice(0, 180) : '', obtained].filter(Boolean).join(' · ')

  gear.push({
    id,
    gameId: String(rawId),
    name,
    category,
    rarity,
    slots: slotsForType(type),
    hulls: hullsForType(type),
    sources: obtained
      ? [{ type: 'drop', detail: obtained }]
      : [{ type: 'drop', detail: 'See in-game archive / events / research / shops' }],
    notes,
    priority: priorityFor(type, rarity),
    type,
  })
}

gear.sort((a, b) => a.name.localeCompare(b.name))

writeFileSync(join(outDir, 'ships.json'), JSON.stringify(ships))
writeFileSync(join(outDir, 'gear.json'), JSON.stringify(gear))
writeFileSync(
  join(outDir, 'meta.json'),
  JSON.stringify(
    {
      shipCount: ships.length,
      gearCount: gear.length,
      builtAt: new Date().toISOString(),
      sources: {
        ships: 'Lycoris-AzurAPI + AzurAPI merge (unique EN names)',
        gear: 'Fernando2603/AzurLane equipment.json + AzurAPI obtainedFrom where matched',
      },
    },
    null,
    2,
  ),
)

console.log(`Wrote ${ships.length} ships, ${gear.length} gear`)
console.log(
  'META-named:',
  ships.filter((s) => /meta/i.test(s.name)).length,
  '| New Jersey:',
  ships.some((s) => s.name === 'New Jersey'),
)
