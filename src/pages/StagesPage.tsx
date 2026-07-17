import { useMemo, useState } from 'react'
import { resolveShipRef } from '../data/catalog'
import { stages } from '../data/stages'
import { evaluateStages } from '../lib/recommendations'
import type { InventoryState, StageMode } from '../types'

interface Props {
  inventory: InventoryState
}

const modes: { id: StageMode | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'story', label: 'Story' },
  { id: 'hard', label: 'Hard' },
  { id: 'event', label: 'Events' },
  { id: 'operation-siren', label: 'Op. Siren' },
]

export function StagesPage({ inventory }: Props) {
  const [mode, setMode] = useState<StageMode | 'all'>('all')
  const results = useMemo(() => evaluateStages(inventory), [inventory])
  const filtered = results.filter((r) => mode === 'all' || r.stage.mode === mode)

  return (
    <div className="page">
      <header className="page-header">
        <h1>Stages</h1>
        <p>
          Compare your dock against sample clear fleets for story, events, and Operation Siren ({stages.length} seeded
          maps).
        </p>
      </header>

      <div className="toolbar">
        <div className="seg wrap">
          {modes.map((m) => (
            <button key={m.id} type="button" className={mode === m.id ? 'active' : ''} onClick={() => setMode(m.id)}>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="stack">
        {filtered.map((r) => (
          <article key={r.stage.id} className={`panel clear-${r.canClear}`}>
            <div className="panel-head">
              <h3>
                {r.stage.chapter}: {r.stage.name}
              </h3>
              <span className={`pill status-${r.canClear}`}>
                {r.canClear === 'likely'
                  ? 'Likely clearable'
                  : r.canClear === 'borderline'
                    ? 'Borderline'
                    : 'Need more ships'}
              </span>
            </div>
            <p className="threat">
              Threat {'★'.repeat(r.stage.threat)}
              {'☆'.repeat(5 - r.stage.threat)}
            </p>
            <p>{r.stage.enemyNotes}</p>
            <p>
              <strong>Power:</strong> {r.stage.recommendedPower}
            </p>
            <p>
              Best sample fleet match: <strong>{r.bestFleetLabel}</strong> ({r.ownedCount}/{r.totalCount} ships ·{' '}
              {Math.round(r.coverage * 100)}%)
            </p>
            {r.stage.sampleFleets.map((fleet) => (
              <div key={fleet.label} className="fleet-sample">
                <h4 className="subhead">{fleet.label}</h4>
                <p className="fine-print">{fleet.notes}</p>
                <ul className="chip-row">
                  {[...fleet.vanguard, ...fleet.main].map((ref) => {
                    const ship = resolveShipRef(ref)
                    const owned = Boolean(ship && inventory.ships[ship.id]?.owned)
                    return (
                      <li key={`${fleet.label}-${ref}`} className={owned ? 'have' : 'need'}>
                        {ship?.name ?? ref}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
            <ul className="tips">
              {r.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            {r.missing.length > 0 ? (
              <p className="missing">Closest fleet still missing: {r.missing.join(', ')}</p>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  )
}
