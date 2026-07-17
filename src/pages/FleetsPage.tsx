import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  buildAllGoalFleets,
  buildFleetFromInventory,
  estimateOil,
  type FleetGoal,
} from '../lib/fleetBuilder'
import { suggestFleets } from '../lib/recommendations'
import {
  deleteSavedFleet,
  loadSavedFleets,
  upsertSavedFleet,
  type SavedFleet,
} from '../lib/savedFleets'
import { resolveShipRef, shipById } from '../data/catalog'
import type { InventoryState, Ship } from '../types'

interface Props {
  inventory: InventoryState
}

const GOALS: { id: FleetGoal; label: string }[] = [
  { id: 'story', label: 'Story' },
  { id: 'boss', label: 'Boss' },
  { id: 'mob', label: 'Mob' },
  { id: 'opsi', label: 'OpSi' },
  { id: 'event-farm', label: 'Event farm' },
  { id: 'aa', label: 'AA' },
  { id: 'low-oil', label: 'Low oil' },
]

function ShipLinks({ ships }: { ships: Ship[] }) {
  if (ships.length === 0) return <p className="fine-print">No owned ships fit this role yet.</p>
  return (
    <ul className="chip-row">
      {ships.map((s) => (
        <li key={s.id} className="have">
          <Link to={`/ships/${s.id}`}>{s.name}</Link>
        </li>
      ))}
    </ul>
  )
}

function idToShips(ids: string[]): Ship[] {
  return ids.map((id) => shipById[id]).filter(Boolean) as Ship[]
}

export function FleetsPage({ inventory }: Props) {
  const [goal, setGoal] = useState<FleetGoal>('story')
  const [saved, setSaved] = useState<SavedFleet[]>(() => loadSavedFleets())
  const [saveName, setSaveName] = useState('')
  const [flash, setFlash] = useState('')

  const built = useMemo(() => buildFleetFromInventory(inventory, goal), [inventory, goal])
  const allGoals = useMemo(() => buildAllGoalFleets(inventory), [inventory])
  const templates = useMemo(() => suggestFleets(inventory), [inventory])
  const oil = useMemo(() => estimateOil(built.vanguard, built.main), [built])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const g = params.get('goal') as FleetGoal | null
    if (g && GOALS.some((x) => x.id === g)) setGoal(g)
  }, [])

  const saveCurrent = () => {
    const name = saveName.trim() || `${built.label} · ${new Date().toLocaleDateString()}`
    const next = upsertSavedFleet({
      id: `fleet-${Date.now()}`,
      name,
      goal: built.goal,
      vanguard: built.vanguard.map((s) => s.id),
      main: built.main.map((s) => s.id),
      notes: built.notes,
      updatedAt: new Date().toISOString(),
    })
    setSaved(next)
    setSaveName('')
    setFlash(`Saved “${name}”.`)
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Fleets</h1>
        <p>Build from ships you own, save named fleets, or check template coverage.</p>
      </header>

      {flash ? <p className="flash">{flash}</p> : null}

      <section className="panel">
        <div className="panel-head">
          <h2>Fleet builder</h2>
          <span className="pill">
            score {built.score} · ~{oil} oil
          </span>
        </div>
        <p className="section-lede">{built.notes}</p>
        <div className="seg wrap" style={{ marginTop: '0.75rem' }}>
          {GOALS.map((g) => (
            <button
              key={g.id}
              type="button"
              className={goal === g.id ? 'active' : ''}
              onClick={() => setGoal(g.id)}
            >
              {g.label}
            </button>
          ))}
        </div>
        <h4 className="subhead">Vanguard</h4>
        <ShipLinks ships={built.vanguard} />
        <h4 className="subhead">Main</h4>
        <ShipLinks ships={built.main} />
        {built.substitutes.map((s) => (
          <div key={s.role}>
            <h4 className="subhead">{s.role}</h4>
            <ShipLinks ships={s.picks} />
          </div>
        ))}
        <div className="toolbar secondary" style={{ marginTop: '1rem' }}>
          <input
            className="search"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder="Name this fleet…"
            aria-label="Saved fleet name"
          />
          <button
            type="button"
            className="btn primary"
            onClick={saveCurrent}
            disabled={built.vanguard.length + built.main.length === 0}
          >
            Save fleet
          </button>
        </div>
      </section>

      {saved.length > 0 ? (
        <section className="section">
          <h2>Saved fleets</h2>
          <div className="stack">
            {saved.map((f) => {
              const vg = idToShips(f.vanguard)
              const main = idToShips(f.main)
              return (
                <article key={f.id} className="panel">
                  <div className="panel-head">
                    <h3>{f.name}</h3>
                    <span className="pill">{f.goal}</span>
                  </div>
                  <p className="fine-print">
                    {[...vg, ...main].map((s) => s.name).join(' · ') || 'Empty'}
                  </p>
                  <p className="fine-print">~{estimateOil(vg, main)} oil · {f.notes}</p>
                  <div className="toolbar secondary">
                    <button type="button" className="btn ghost" onClick={() => setGoal(f.goal)}>
                      Use goal
                    </button>
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => {
                        setSaved(deleteSavedFleet(f.id))
                        setFlash('Fleet deleted.')
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}

      <section className="section">
        <h2>All goals at a glance</h2>
        <div className="stack">
          {allGoals.map((f) => (
            <article key={f.goal} className="panel">
              <div className="panel-head">
                <h3>{f.label}</h3>
                <button type="button" className="btn ghost" onClick={() => setGoal(f.goal)}>
                  Use
                </button>
              </div>
              <p className="fine-print">
                {[...f.vanguard, ...f.main].map((s) => s.name).join(' · ') || 'Need more ships logged'}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Template coverage</h2>
        <p className="section-lede">How close you are to curated meta fleets.</p>
        <div className="stack">
          {templates.map((f) => (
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
              <OwnedChips refs={f.vanguard} inventory={inventory} />
              <h4 className="subhead">Main</h4>
              <OwnedChips refs={f.main} inventory={inventory} />
              <p>{f.notes}</p>
              {f.missing.length > 0 ? (
                <p className="missing">Missing: {f.missing.join(', ')}</p>
              ) : (
                <p className="missing ok">You own every ship in this template.</p>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

function OwnedChips({ refs, inventory }: { refs: string[]; inventory: InventoryState }) {
  if (refs.length === 0) return <p className="fine-print">—</p>
  return (
    <ul className="chip-row">
      {refs.map((ref) => {
        const ship = resolveShipRef(ref)
        const owned = Boolean(ship && inventory.ships[ship.id]?.owned)
        return (
          <li key={ref} className={owned ? 'have' : 'need'}>
            {ship ? <Link to={`/ships/${ship.id}`}>{ship.name}</Link> : ref}
          </li>
        )
      })}
    </ul>
  )
}
