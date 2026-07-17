import { useEffect, useMemo, useState } from 'react'
import { ships } from '../data/catalog'
import { useInventoryContext } from '../context/InventoryContext'
import { loadPrefs, type AppPrefs } from '../lib/prefs'
import type { Ship } from '../types'

const SWAP_MS = 16000
const TILES = 8

function rarityRank(r: string): number {
  return ({ UR: 6, Decisive: 6, Priority: 5, SSR: 4, SR: 3, R: 2, N: 1 } as Record<string, number>)[r] ?? 0
}

function artPool(ownedIds: Set<string>): Ship[] {
  const withArt = ships.filter((s) => Boolean(s.portrait || s.thumbnail))
  const owned = withArt
    .filter((s) => ownedIds.has(s.id))
    .sort((a, b) => rarityRank(String(b.rarity)) - rarityRank(String(a.rarity)))

  const featured = withArt
    .filter((s) => ['UR', 'SSR', 'Priority', 'Decisive'].includes(String(s.rarity)))
    .sort((a, b) => rarityRank(String(b.rarity)) - rarityRank(String(a.rarity)))

  const merged: Ship[] = []
  for (const s of [...owned, ...featured, ...withArt]) {
    if (!merged.some((m) => m.id === s.id) && (s.portrait || s.thumbnail)) merged.push(s)
    if (merged.length >= 40) break
  }
  return merged
}

function windowShips(pool: Ship[], start: number, count: number): Ship[] {
  if (pool.length === 0) return []
  const out: Ship[] = []
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    out.push(pool[(start + i) % pool.length])
  }
  return out
}

interface Props {
  intensity?: AppPrefs['wallpaper']
}

/**
 * Atmospheric collage wallpaper behind content —
 * ocean base + portrait tiles (no single stretched image).
 */
export function ContentWallpaper({ intensity }: Props) {
  const mode = intensity ?? loadPrefs().wallpaper
  const inv = useInventoryContext()
  const ownedIds = useMemo(() => {
    const set = new Set<string>()
    if (!inv) return set
    for (const [id, e] of Object.entries(inv.inventory.ships)) {
      if (e.owned) set.add(id)
    }
    return set
  }, [inv])

  const pool = useMemo(() => artPool(ownedIds), [ownedIds])
  const [offset, setOffset] = useState(0)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    if (mode === 'off' || pool.length <= TILES) return
    const id = window.setInterval(() => {
      setFade(false)
      window.setTimeout(() => {
        setOffset((o) => (o + TILES) % pool.length)
        setFade(true)
      }, 500)
    }, SWAP_MS)
    return () => window.clearInterval(id)
  }, [pool.length, mode])

  const tiles = useMemo(() => windowShips(pool, offset, TILES), [pool, offset])
  if (mode === 'off' || tiles.length === 0) return null

  return (
    <div className={`content-wallpaper wallpaper-${mode}`} aria-hidden>
      <div className="content-wallpaper-sea">
        <img src="/hero-ocean.jpg" alt="" />
      </div>
      <div className={`content-wallpaper-mosaic ${fade ? 'is-in' : 'is-out'}`}>
        {tiles.map((ship, i) => {
          const src = ship.portrait || ship.thumbnail
          if (!src) return null
          return (
            <figure
              key={`${ship.id}-${offset}-${i}`}
              className={`content-wallpaper-tile tile-${i % 8}`}
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <img src={src} alt="" loading="lazy" decoding="async" />
            </figure>
          )
        })}
      </div>
      <div className="content-wallpaper-mist" />
      <div className="content-wallpaper-grain" />
    </div>
  )
}
