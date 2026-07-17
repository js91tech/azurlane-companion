import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ships } from '../data/catalog'
import { useInventoryContext } from '../context/InventoryContext'
import type { Ship } from '../types'

const ROTATE_MS = 9000
const VISIBLE = 7

function rarityRank(r: string): number {
  return ({ UR: 6, Decisive: 6, Priority: 5, SSR: 4, SR: 3, R: 2, N: 1 } as Record<string, number>)[r] ?? 0
}

function pickPool(ownedIds: Set<string>): Ship[] {
  const withArt = ships.filter((s) => Boolean(s.portrait || s.thumbnail))
  const owned = withArt
    .filter((s) => ownedIds.has(s.id))
    .sort((a, b) => rarityRank(String(b.rarity)) - rarityRank(String(a.rarity)) || a.name.localeCompare(b.name))

  if (owned.length >= 4) return owned

  const featured = withArt
    .filter((s) => ['UR', 'SSR', 'Priority', 'Decisive'].includes(String(s.rarity)))
    .sort((a, b) => rarityRank(String(b.rarity)) - rarityRank(String(a.rarity)) || a.name.localeCompare(b.name))

  const merged = [...owned]
  for (const s of featured) {
    if (!merged.some((m) => m.id === s.id)) merged.push(s)
    if (merged.length >= 36) break
  }
  return merged.length > 0 ? merged : withArt.slice(0, 36)
}

function sliceWindow(pool: Ship[], start: number, count: number): Ship[] {
  if (pool.length === 0) return []
  const out: Ship[] = []
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    out.push(pool[(start + i) % pool.length])
  }
  return out
}

export function ShipBackdrop() {
  const inv = useInventoryContext()
  const location = useLocation()
  const isHome = location.pathname === '/'

  const ownedIds = useMemo(() => {
    const set = new Set<string>()
    if (!inv) return set
    for (const [id, e] of Object.entries(inv.inventory.ships)) {
      if (e.owned) set.add(id)
    }
    return set
  }, [inv])

  const pool = useMemo(() => pickPool(ownedIds), [ownedIds])
  const [offset, setOffset] = useState(0)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    if (pool.length <= VISIBLE) return
    const id = window.setInterval(() => {
      setFade(false)
      window.setTimeout(() => {
        setOffset((o) => (o + VISIBLE) % pool.length)
        setFade(true)
      }, 380)
    }, ROTATE_MS)
    return () => window.clearInterval(id)
  }, [pool.length])

  const visible = useMemo(() => sliceWindow(pool, offset, VISIBLE), [pool, offset])
  const usingDock = ownedIds.size >= 4

  if (visible.length === 0) return null

  return (
    <section className={`ship-backdrop ${isHome ? 'ship-backdrop-home' : ''}`} aria-hidden={!usingDock}>
      <div className={`ship-backdrop-track ${fade ? 'is-in' : 'is-out'}`}>
        {visible.map((ship, i) => {
          const src = ship.portrait || ship.thumbnail
          if (!src) return null
          return (
            <Link
              key={`${ship.id}-${offset}-${i}`}
              to={`/ships/${ship.id}`}
              className="ship-backdrop-card"
              style={{ animationDelay: `${i * 70}ms` }}
              title={ship.name}
            >
              <img src={src} alt="" loading="lazy" decoding="async" />
              <span className="ship-backdrop-name">{ship.name}</span>
            </Link>
          )
        })}
      </div>
      <div className="ship-backdrop-veil" />
      <p className="ship-backdrop-caption">
        {usingDock ? 'Your dock on parade' : 'Featured fleet · log ships to personalize'}
      </p>
    </section>
  )
}
