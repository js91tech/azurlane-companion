import { Link, useParams } from 'react-router-dom'
import { gearById, ships } from '../data/catalog'
import type { InventoryState } from '../types'

interface Props {
  inventory: InventoryState
  toggleGear: (id: string) => void
  setGearCount: (id: string, count: number) => void
}

export function GearDetailPage({ inventory, toggleGear, setGearCount }: Props) {
  const { id } = useParams()
  const item = id ? gearById[id] : undefined

  if (!item) {
    return (
      <div className="page">
        <p>Gear not found.</p>
        <Link to="/gear">Back to gear</Link>
      </div>
    )
  }

  const entry = inventory.gear[item.id]
  const owned = Boolean(entry?.owned)
  const compatible =
    item.hulls === 'all'
      ? 'All hulls'
      : item.hulls.join(', ')

  const sampleShips = ships
    .filter((s) => item.hulls === 'all' || item.hulls.includes(s.hull))
    .filter((s) => ['UR', 'SSR', 'Priority', 'Decisive'].includes(String(s.rarity)))
    .slice(0, 8)

  return (
    <div className="page">
      <p>
        <Link className="text-link" to="/gear">
          ← Gear
        </Link>
      </p>
      <header className="page-header">
        <h1>{item.name}</h1>
        <p>
          {item.category} · {item.rarity} · priority {item.priority}
        </p>
      </header>

      <section className="panel">
        <div className="toolbar secondary">
          <button type="button" className={owned ? 'btn ghost' : 'btn primary'} onClick={() => toggleGear(item.id)}>
            {owned ? 'Mark not owned' : 'Mark owned'}
          </button>
          {owned ? (
            <label className="fine-print">
              Copies{' '}
              <input
                className="count"
                type="number"
                min={1}
                value={entry?.count ?? 1}
                onChange={(e) => setGearCount(item.id, Number(e.target.value) || 0)}
              />
            </label>
          ) : null}
        </div>
        {item.notes ? <p>{item.notes}</p> : null}
        <h4 className="subhead">Fits</h4>
        <p>
          Slots: {item.slots.join(', ')} · Hulls: {compatible}
        </p>
        <h4 className="subhead">Sources</h4>
        <ul className="source-list">
          {item.sources.map((s) => (
            <li key={`${s.type}-${s.detail}`}>
              <span className="source-type">{s.type}</span>
              {s.detail}
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>Example ships</h2>
        <ul className="chip-row">
          {sampleShips.map((s) => (
            <li key={s.id}>
              <Link to={`/ships/${s.id}`}>{s.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
