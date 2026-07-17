import { useMemo, useState } from 'react'
import { catalogMeta } from '../data/catalog'
import { recommendGearForInventory, searchGear } from '../lib/recommendations'
import type { InventoryState } from '../types'

interface Props {
  inventory: InventoryState
}

export function GearPage({ inventory }: Props) {
  const [q, setQ] = useState('')
  const [view, setView] = useState<'guide' | 'recs'>('guide')

  const list = useMemo(() => searchGear(q), [q])
  const recs = useMemo(() => recommendGearForInventory(inventory).slice(0, 12), [inventory])

  return (
    <div className="page">
      <header className="page-header">
        <h1>Gear</h1>
        <p>Find how to obtain pieces, then see inventory-aware fits for your ships.</p>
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
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search gear or source…"
            aria-label="Search gear"
          />
        ) : null}
      </div>

      {view === 'guide' ? (
        <div className="stack">
          {list.map((g) => {
            const owned = inventory.gear[g.id]?.owned
            return (
              <article key={g.id} className="panel">
                <div className="panel-head">
                  <h3>{g.name}</h3>
                  <span className="pill">
                    {g.rarity} · {g.category}
                    {owned ? ' · owned' : ''}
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
          <p className="fine-print">
            Catalog: {catalogMeta.gearCount} gear pieces (community data dump).
          </p>
        </div>
      ) : (
        <div className="stack">
          {recs.map((r) => (
            <article key={r.shipId} className="panel">
              <div className="panel-head">
                <h3>{r.shipName}</h3>
                <span className="pill">fit score {Math.round(r.score)}</span>
              </div>
              <ul className="fit-list">
                {r.slots.map((slot) => (
                  <li key={`${r.shipId}-${slot.slot}`} className={slot.owned ? 'have' : 'need'}>
                    <span className="slot">{slot.slot}</span>
                    <span className="gear-name">{slot.gearName}</span>
                    <span className="reason">{slot.reason}</span>
                  </li>
                ))}
              </ul>
              {r.missing.length > 0 ? (
                <p className="missing">Still farming: {r.missing.join(', ')}</p>
              ) : (
                <p className="missing ok">You own the suggested pieces for this fit.</p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
