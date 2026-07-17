import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { buildProgressPlan, type ProgressChapter } from '../lib/progression'
import { loadPrefs, savePrefs } from '../lib/prefs'
import type { InventoryState } from '../types'

interface Props {
  inventory: InventoryState
}

const CHAPTERS: { id: ProgressChapter; label: string }[] = [
  { id: 'early', label: 'Ch. 1–6' },
  { id: 'mid', label: 'Ch. 7–10' },
  { id: 'late', label: 'Ch. 11–13' },
  { id: 'endgame', label: '14+ / OpSi' },
]

export function ProgressPage({ inventory }: Props) {
  const [chapter, setChapter] = useState<ProgressChapter>(() => loadPrefs().chapter)
  const plan = useMemo(() => buildProgressPlan(inventory, chapter), [inventory, chapter])

  const selectChapter = (id: ProgressChapter) => {
    setChapter(id)
    savePrefs({ ...loadPrefs(), chapter: id })
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Progression</h1>
        <p>What to farm next based on where you are in the game and what you own.</p>
      </header>

      <section className="panel">
        <h2>Where are you?</h2>
        <p className="section-lede">Pick your current chapter band — saved on this device.</p>
        <div className="seg wrap" style={{ marginTop: '0.75rem' }}>
          {CHAPTERS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={chapter === c.id ? 'active' : ''}
              onClick={() => selectChapter(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>{plan.title}</h2>
        <p>{plan.summary}</p>
        <h4 className="subhead">Focus fleet</h4>
        <p>{plan.focusFleet}</p>
        <p>
          <Link className="text-link" to="/fleets">
            Open fleet builder →
          </Link>
        </p>
      </section>

      <section className="section">
        <h2>Priorities</h2>
        <div className="stack">
          {plan.tips.map((t) => (
            <article key={t.id} className={`panel tip-${t.priority}`}>
              <div className="panel-head">
                <h3>{t.title}</h3>
                <span
                  className={`pill status-${t.priority === 'high' ? 'need-more' : t.priority === 'medium' ? 'borderline' : 'likely'}`}
                >
                  {t.priority}
                </span>
              </div>
              <p>{t.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {plan.gearPriorities.length > 0 ? (
        <section className="section">
          <h2>Gear to chase</h2>
          <ul className="chip-row">
            {plan.gearPriorities.map((name) => (
              <li key={name} className="need">
                {name}
              </li>
            ))}
          </ul>
          <p>
            <Link className="text-link" to="/gear">
              Open gear guide →
            </Link>
          </p>
        </section>
      ) : null}

      {plan.nextStages.length > 0 ? (
        <section className="section">
          <h2>Relevant stages</h2>
          <ul className="tips">
            {plan.nextStages.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p>
            <Link className="text-link" to="/stages">
              Open stages →
            </Link>
          </p>
        </section>
      ) : null}
    </div>
  )
}
