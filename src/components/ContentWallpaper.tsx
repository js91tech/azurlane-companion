import { useEffect, useMemo, useState } from 'react'
import { ships } from '../data/catalog'
import { useInventoryContext } from '../context/InventoryContext'
import type { Ship } from '../types'

const SWAP_MS = 14000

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
    if (merged.length >= 24) break
  }
  return merged
}

/** Soft cinematic wallpaper behind page content (not the header parade). */
export function ContentWallpaper() {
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
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (pool.length < 2) return
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % pool.length)
    }, SWAP_MS)
    return () => window.clearInterval(id)
  }, [pool.length])

  if (pool.length === 0) return null

  const current = pool[index % pool.length]
  const next = pool[(index + 1) % pool.length]
  const prev = pool[(index + pool.length - 1) % pool.length]
  const src = (s: Ship) => s.portrait || s.thumbnail || ''

  return (
    <div className="content-wallpaper" aria-hidden>
      <div className="content-wallpaper-layer is-prev" key={`p-${prev.id}-${index}`}>
        <img src={src(prev)} alt="" />
      </div>
      <div className="content-wallpaper-layer is-active" key={`a-${current.id}-${index}`}>
        <img src={src(current)} alt="" />
      </div>
      <div className="content-wallpaper-layer is-next" key={`n-${next.id}-${index}`}>
        <img src={src(next)} alt="" />
      </div>
      <div className="content-wallpaper-mist" />
      <div className="content-wallpaper-grain" />
    </div>
  )
}
