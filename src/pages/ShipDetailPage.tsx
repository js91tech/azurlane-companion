import { Link, useParams } from 'react-router-dom'
import { shipById } from '../data/catalog'
import { recommendGearForInventory } from '../lib/recommendations'
import type { InventoryState } from '../types'

interface Props {
  inventory: InventoryState
  toggleShip: (id: string) => void
}

export function ShipDetailPage({ inventory, toggleShip }: Props) {
  const { id } = useParams()
  const ship = id ? shipById[id] : undefined

  if (!ship) {
    return (
      <div className="page">
        <p>Ship not found.</p>
        <Link to="/inventory">Back to inventory</Link>
      </div>
    )
  }

  const owned = Boolean(inventory.ships[ship.id]?.owned)
  const fit = recommendGearForInventory(inventory).find((r) => r.shipId === ship.id)

  return (
    <div className="page">
      <p>
        <Link className="text-link" to="/inventory">
          ← Inventory
        </Link>
      </p>
      <header className="page-header">
        <h1>{ship.name}</h1>
        <p>
          {ship.hullLabel || ship.hull} · {ship.rarityLabel || ship.rarity} · {ship.faction}
          {ship.className ? ` · ${ship.className}` : ''}
        </p>
      </header>

      <section className="panel">
        <div className="toolbar secondary">
          <button type="button" className={owned ? 'btn ghost' : 'btn primary'} onClick={() => toggleShip(ship.id)}>
            {owned ? 'Mark not owned' : 'Mark owned'}
          </button>
        </div>
        {ship.notes ? <p>{ship.notes}</p> : null}
        {ship.obtainedFrom && ship.obtainedFrom.length > 0 ? (
          <>
            <h4 className="subhead">Obtain</h4>
            <ul className="tips">
              {ship.obtainedFrom.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </>
        ) : null}
        {ship.retrofit ? <p className="fine-print">Retrofit available.</p> : null}
      </section>

      {fit ? (
        <section className="section">
          <h2>Suggested gear (copy-aware)</h2>
          <ul className="fit-list">
            {fit.slots.map((slot) => (
              <li key={slot.slot} className={slot.owned ? 'have' : 'need'}>
                <span className="slot">{slot.slot}</span>
                <span className="gear-name">
                  <Link to={`/gear/${slot.gearId}`}>{slot.gearName}</Link>
                </span>
                <span className="reason">{slot.reason}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="fine-print">Mark this ship owned (and log gear) to see personalized fits.</p>
      )}
    </div>
  )
}
