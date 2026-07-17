import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { catalogMeta } from '../data/catalog'
import { recommendGearForInventory, searchGear } from '../lib/recommendations'
import type { InventoryState } from '../types'

interface Props {
  inventory: InventoryState
}

export function GearPage({ inventory }: Props) {
  const [q, setQ] = useState('')
  const [view, setView] = useState<'guide' | 'recs'>('guide')
  const [visible, setVisible] = useState(60)

  const list = useMemo(() => searchGear(q), [q])
  const shown = list.slice(0, visible)
  const recs = useMemo(() => recommendGearForInventory(inventory).slice(0, 16), [inventory])

  return (
    <div className="page">
      <header className="page-header">
        <h1>Gear</h1>
        <p>
          Obtain paths and copy-aware fits — each owned gear copy is only assigned once across ships.
        </p>
      </header>

      <div className="toolbar">
        <div className="seg">
          <button type="button" className={view === 'guide' ? 'active' : ''} onClick={() => setView('guide')}>
            How to get
          </button>
          <button type="button" className={view === 'recs' ? 'active' : ''} onClick={() => setView('recs')}>
            Recommendations
          </button>
        </div>
        {view === 'guide' ? (
          <input
            className="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setVisible(60)
            }}
            placeholder="Search gear or source…"
            aria-label="Search gear"
          />
        ) : null}
      </div>

      {view === 'guide' ? (
        <div className="stack">
          {shown.map((g) => {
            const owned = inventory.gear[g.id]?.owned
            const count = inventory.gear[g.id]?.count
            return (
              <article key={g.id} className="panel">
                <div className="panel-head">
                  <h3>
                    <Link to={`/gear/${g.id}`}>{g.name}</Link>
                  </h3>
                  <span className="pill">
                    {g.rarity} · {g.category}
                    {owned ? ` · ×${count ?? 1}` : ''}
                  </span>
                </div>
                <p>{g.notes}</p>
                <h4 className="subhead">Sources</h4>
                <ul className="source-list">
                  {g.sources.map((s) => (
                    <li key={`${g.id}-${s.type}-${s.detail}`}>
                      <span className="source-type">{s.type}</span>
                      {s.detail}
                      {s.difficulty ? ` (${s.difficulty})` : ''}
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
          {list.length === 0 ? <p className="empty">No gear matched that search.</p> : null}
          {list.length > visible ? (
            <button type="button" className="btn ghost load-more" onClick={() => setVisible((n) => n + 60)}>
              Show more ({list.length - visible} left)
            </button>
          ) : null}
          <p className="fine-print">Catalog: {catalogMeta.gearCount} gear pieces.</p>
        </div>
      ) : (
        <div className="stack">
          <p className="fine-print">
            Ships ranked by importance. Owned copies are reserved so one radar is not recommended for every ship.
          </p>
          {recs.map((r) => (
            <article key={r.shipId} className="panel">
              <div className="panel-head">
                <h3>
                  <Link to={`/ships/${r.shipId}`}>{r.shipName}</Link>
                </h3>
                <span className="pill">fit score {Math.round(r.score)}</span>
              </div>
              <ul className="fit-list">
                {r.slots.map((slot) => (
                  <li key={`${r.shipId}-${slot.slot}`} className={slot.owned ? 'have' : 'need'}>
                    <span className="slot">{slot.slot}</span>
                    <span className="gear-name">
                      <Link to={`/gear/${slot.gearId}`}>{slot.gearName}</Link>
                    </span>
                    <span className="reason">{slot.reason}</span>
                  </li>
                ))}
              </ul>
              {r.missing.length > 0 ? (
                <p className="missing">Still farming: {r.missing.join(', ')}</p>
              ) : (
                <p className="missing ok">Copies covered for this fit.</p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
