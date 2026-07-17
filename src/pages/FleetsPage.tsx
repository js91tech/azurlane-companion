import { useMemo } from 'react'
import { resolveShipRef } from '../data/catalog'
import { suggestFleets } from '../lib/recommendations'
import type { InventoryState } from '../types'

interface Props {
  inventory: InventoryState
}

function OwnedChips({ ids, inventory }: { ids: string[]; inventory: InventoryState }) {
  if (ids.length === 0) return <p className="fine-print">—</p>
  return (
    <ul className="chip-row">
      {ids.map((ref) => {
        const ship = resolveShipRef(ref)
        const id = ship?.id
        const owned = Boolean(id && inventory.ships[id]?.owned)
        return (
          <li key={ref} className={owned ? 'have' : 'need'}>
            {ship?.name ?? ref}
          </li>
        )
      })}
    </ul>
  )
}

export function FleetsPage({ inventory }: Props) {
  const fleets = useMemo(() => suggestFleets(inventory), [inventory])

  return (
    <div className="page">
      <header className="page-header">
        <h1>Fleets</h1>
        <p>Suggested compositions ranked by how much of each fleet you already own.</p>
      </header>

      <div className="stack">
        {fleets.map((f) => (
          <article key={f.id} className="panel">
            <div className="panel-head">
              <h3>{f.name}</h3>
              <span className="pill">{f.score}% ready</span>
            </div>
            <p className="purpose">{f.purpose}</p>
            <div className="meter" aria-hidden>
              <span style={{ width: `${f.score}%` }} />
            </div>
            <h4 className="subhead">Vanguard</h4>
            <OwnedChips ids={f.vanguard} inventory={inventory} />
            <h4 className="subhead">Main</h4>
            <OwnedChips ids={f.main} inventory={inventory} />
            <p>{f.notes}</p>
            {f.missing.length > 0 ? (
              <p className="missing">Missing: {f.missing.join(', ')}</p>
            ) : (
              <p className="missing ok">You own every ship in this template.</p>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
