import { Link } from 'react-router-dom'
import { catalogMeta } from '../data/catalog'
import { buildFleetFromInventory } from '../lib/fleetBuilder'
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
  const built = buildFleetFromInventory(inventory, ownedShipCount < 15 ? 'story' : 'boss')

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Dockyard aide</p>
          <h1 className="hero-brand">Azur Lane Companion</h1>
          <p className="hero-lede">
            Track {catalogMeta.shipCount} ships and {catalogMeta.gearCount} gear pieces, build fleets from your dock,
            and plan what to farm next.
          </p>
          <div className="cta-row">
            <Link className="btn primary" to="/inventory">
              Log inventory
            </Link>
            <Link className="btn ghost" to="/fleets">
              Build fleet
            </Link>
            <Link className="btn ghost" to="/progress">
              Progression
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
        <h2>Suggested from your dock</h2>
        <p className="section-lede">
          {built.label}:{' '}
          {[...built.vanguard, ...built.main].map((s) => s.name).join(', ') || 'Log ships to generate a fleet'}
        </p>
        <Link className="text-link" to="/fleets">
          Open fleet builder →
        </Link>
      </section>

      <section className="section">
        <h2>Template coverage</h2>
        <div className="card-list">
          {fleets.map((f) => (
            <article key={f.id} className="panel">
              <div className="panel-head">
                <h3>{f.name}</h3>
                <span className="pill">
                  {f.ownedCount}/{f.totalCount} owned
                </span>
              </div>
              <p>{f.purpose}</p>
              <div className="meter" aria-label={`${f.score}% coverage`}>
                <span style={{ width: `${f.score}%` }} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section note-block">
        <h2>Big-dock toolkit</h2>
        <p>
          Checklist, screenshot review, paste lists, and sync codes between phone and PC — all on-device, no account
          required.
        </p>
      </section>
    </div>
  )
}
