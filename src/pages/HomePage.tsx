import { Link } from 'react-router-dom'
import { catalogMeta } from '../data/catalog'
import { evaluateStages, suggestFleets } from '../lib/recommendations'
import type { InventoryState } from '../types'

interface Props {
  inventory: InventoryState
  ownedShipCount: number
  ownedGearCount: number
}

export function HomePage({ inventory, ownedShipCount, ownedGearCount }: Props) {
  const fleets = suggestFleets(inventory).slice(0, 3)
  const stages = evaluateStages(inventory)
  const likely = stages.filter((s) => s.canClear === 'likely').length

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Dockyard aide</p>
          <h1 className="hero-brand">Azur Lane Companion</h1>
          <p className="hero-lede">
            Track what you own across {catalogMeta.shipCount} ships and {catalogMeta.gearCount} gear pieces, get fits and
            fleet ideas, and see which fleets can push story, events, and Operation Siren.
          </p>
          <div className="cta-row">
            <Link className="btn primary" to="/inventory">
              Log inventory
            </Link>
            <Link className="btn ghost" to="/stages">
              Check stages
            </Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden>
          <div className="horizon" />
          <div className="wake" />
          <div className="buoy" />
        </div>
      </section>

      <section className="section stats-strip">
        <div>
          <strong>{ownedShipCount}</strong>
          <span>ships logged</span>
        </div>
        <div>
          <strong>{ownedGearCount}</strong>
          <span>gear pieces</span>
        </div>
        <div>
          <strong>{likely}</strong>
          <span>stages looking clearable</span>
        </div>
      </section>

      <section className="section">
        <h2>Best fleets from your dock</h2>
        <p className="section-lede">Ranked by how many ships you already own.</p>
        <div className="card-list">
          {fleets.map((f) => (
            <article key={f.id} className="panel">
              <div className="panel-head">
                <h3>{f.name}</h3>
                <span className="pill">{f.ownedCount}/{f.totalCount} owned</span>
              </div>
              <p>{f.purpose}</p>
              <div className="meter" aria-label={`${f.score}% coverage`}>
                <span style={{ width: `${f.score}%` }} />
              </div>
            </article>
          ))}
        </div>
        <Link className="text-link" to="/fleets">
          Open all fleet suggestions →
        </Link>
      </section>

      <section className="section note-block">
        <h2>Logging a big dock</h2>
        <p>
          Use <em>Dock checklist</em> to hide ships you already marked, paste a name list, or upload dockyard
          screenshots (OCR runs on your device). Export JSON when you are done so you never re-enter everything.
        </p>
      </section>
    </div>
  )
}
