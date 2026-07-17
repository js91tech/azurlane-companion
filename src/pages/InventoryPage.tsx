import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ScreenshotImport } from '../components/ScreenshotImport'
import { SyncPanel } from '../components/SyncPanel'
import {
  allFactions,
  allGearCategories,
  allHulls,
  allRarities,
  catalogMeta,
  gear,
  ships,
} from '../data/catalog'
import { matchGearList } from '../lib/gearMatch'
import { matchNameList } from '../lib/shipMatch'
import type { InventoryState } from '../types'

interface Props {
  inventory: InventoryState
  toggleShip: (id: string) => void
  setShipsOwned: (ids: string[], owned: boolean) => void
  toggleGear: (id: string) => void
  setGearOwned: (ids: string[], owned: boolean) => void
  setGearCount: (id: string, count: number) => void
  reset: () => void
  replaceInventory: (state: InventoryState) => void
  download: () => void
  upload: (file: File) => Promise<void>
  ownedShipCount: number
  ownedGearCount: number
}

type OwnFilter = 'all' | 'owned' | 'missing'

export function InventoryPage({
  inventory,
  toggleShip,
  setShipsOwned,
  toggleGear,
  setGearOwned,
  setGearCount,
  reset,
  replaceInventory,
  download,
  upload,
  ownedShipCount,
  ownedGearCount,
}: Props) {
  const [tab, setTab] = useState<'ships' | 'gear'>('ships')
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')
  const [checklist, setChecklist] = useState(false)
  const [ownFilter, setOwnFilter] = useState<OwnFilter>('all')
  const [hull, setHull] = useState('all')
  const [faction, setFaction] = useState('all')
  const [rarity, setRarity] = useState('all')
  const [category, setCategory] = useState('all')
  const [paste, setPaste] = useState('')
  const [pasteReport, setPasteReport] = useState('')
  const [gearPaste, setGearPaste] = useState('')
  const [gearPasteReport, setGearPasteReport] = useState('')
  const [visibleCount, setVisibleCount] = useState(80)
  const [importOpen, setImportOpen] = useState(true)

  const ownedShipIds = useMemo(() => {
    return new Set(
      Object.entries(inventory.ships)
        .filter(([, e]) => e.owned)
        .map(([id]) => id),
    )
  }, [inventory.ships])

  const effectiveOwnFilter: OwnFilter = checklist ? 'missing' : ownFilter

  const remainingShips = useMemo(
    () => ships.filter((s) => !inventory.ships[s.id]?.owned).length,
    [inventory.ships],
  )
  const checklistProgress = ships.length === 0 ? 0 : Math.round((ownedShipCount / ships.length) * 100)

  const filteredShips = useMemo(() => {
    const query = q.trim().toLowerCase()
    return ships.filter((s) => {
      const owned = Boolean(inventory.ships[s.id]?.owned)
      if (effectiveOwnFilter === 'owned' && !owned) return false
      if (effectiveOwnFilter === 'missing' && owned) return false
      if (hull !== 'all' && s.hull !== hull) return false
      if (faction !== 'all' && s.faction !== faction) return false
      if (rarity !== 'all' && s.rarity !== rarity) return false
      if (!query) return true
      return (
        s.name.toLowerCase().includes(query) ||
        s.hull.toLowerCase().includes(query) ||
        s.faction.toLowerCase().includes(query) ||
        (s.nameJp || '').toLowerCase().includes(query)
      )
    })
  }, [q, inventory.ships, effectiveOwnFilter, hull, faction, rarity])

  const filteredGear = useMemo(() => {
    const query = q.trim().toLowerCase()
    return gear.filter((g) => {
      const owned = Boolean(inventory.gear[g.id]?.owned)
      if (ownFilter === 'owned' && !owned) return false
      if (ownFilter === 'missing' && owned) return false
      if (category !== 'all' && g.category !== category) return false
      if (rarity !== 'all' && g.rarity !== rarity) return false
      if (!query) return true
      return g.name.toLowerCase().includes(query) || g.category.toLowerCase().includes(query)
    })
  }, [q, inventory.gear, ownFilter, category, rarity])

  const visibleShips = filteredShips.slice(0, visibleCount)
  const visibleGear = filteredGear.slice(0, visibleCount)
  const filteredIds = tab === 'ships' ? filteredShips.map((s) => s.id) : filteredGear.map((g) => g.id)

  const applyPaste = () => {
    const result = matchNameList(paste)
    setShipsOwned(result.ids, true)
    const parts = [
      `Added ${result.ids.length} ships.`,
      result.ambiguous.length ? `${result.ambiguous.length} ambiguous (skipped).` : '',
      result.unmatched.length ? `${result.unmatched.length} unmatched.` : '',
    ].filter(Boolean)
    setPasteReport(
      [
        parts.join(' '),
        result.unmatched.length
          ? `Unmatched: ${result.unmatched
              .slice(0, 12)
              .map((u) => u.query)
              .join(', ')}${result.unmatched.length > 12 ? '…' : ''}`
          : '',
        result.ambiguous.length
          ? `Ambiguous: ${result.ambiguous
              .slice(0, 8)
              .map((a) => `${a.query}→(${a.candidates?.join(' / ')})`)
              .join('; ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
    )
    setMsg(`Paste import: ${result.ids.length} owned.`)
    setTab('ships')
  }

  const applyGearPaste = () => {
    const result = matchGearList(gearPaste)
    setGearOwned(result.ids, true)
    const parts = [
      `Added ${result.ids.length} gear.`,
      result.ambiguous.length ? `${result.ambiguous.length} ambiguous (skipped).` : '',
      result.unmatched.length ? `${result.unmatched.length} unmatched.` : '',
    ].filter(Boolean)
    setGearPasteReport(
      [
        parts.join(' '),
        result.unmatched.length
          ? `Unmatched: ${result.unmatched.slice(0, 12).join(', ')}${result.unmatched.length > 12 ? '…' : ''}`
          : '',
        result.ambiguous.length
          ? `Ambiguous: ${result.ambiguous.slice(0, 8).join(', ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
    )
    setMsg(`Gear paste: ${result.ids.length} owned.`)
    setTab('gear')
  }

  const enableChecklist = () => {
    setChecklist(true)
    setTab('ships')
    setOwnFilter('missing')
    setVisibleCount(80)
    setMsg('Dock checklist on — owned ships stay hidden. Tap to mark owned.')
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Inventory</h1>
        <p>
          {catalogMeta.shipCount} ships · {catalogMeta.gearCount} gear in catalog. You have logged{' '}
          {ownedShipCount} ships · {ownedGearCount} gear.
        </p>
      </header>

      <section className={`panel checklist-panel ${checklist ? 'active' : ''}`}>
        <div className="panel-head">
          <h2>Dock checklist</h2>
          <span className="pill">
            {ownedShipCount}/{ships.length} · {remainingShips} left
          </span>
        </div>
        <p className="section-lede">
          Work through ships you have not marked yet. Checking one removes it from the list so you only see what is
          left.
        </p>
        <div className="meter checklist-meter" aria-label={`${checklistProgress}% of catalog logged`}>
          <span style={{ width: `${checklistProgress}%` }} />
        </div>
        <div className="toolbar secondary">
          {!checklist ? (
            <button type="button" className="btn primary" onClick={enableChecklist}>
              Start checklist
            </button>
          ) : (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setChecklist(false)
                setOwnFilter('all')
                setMsg('Checklist off.')
              }}
            >
              Exit checklist
            </button>
          )}
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              setImportOpen((v) => !v)
            }}
          >
            {importOpen ? 'Hide import tools' : 'Show import tools'}
          </button>
        </div>
      </section>

      {importOpen ? (
        <>
          <ScreenshotImport
            alreadyOwned={ownedShipIds}
            onShipsFound={(ids) => {
              setShipsOwned(ids, true)
              setMsg(`Screenshot import: marked ${ids.length} ships owned.`)
              setTab('ships')
              if (checklist) setOwnFilter('missing')
            }}
          />

          <SyncPanel
            inventory={inventory}
            onApply={(state) => {
              replaceInventory(state)
              setMsg('Inventory updated from sync code.')
            }}
          />

          <section className="panel paste-panel">
            <h2>Paste names</h2>
            <p className="section-lede">
              Paste ship names from a note or spreadsheet — one per line or comma-separated.
            </p>
            <textarea
              className="paste-box"
              value={paste}
              onChange={(e) => setPaste(e.target.value)}
              placeholder={'New Jersey\nShimakaze\nBelfast\nHelena META\nEnterprise, Unicorn, Perseus'}
              rows={4}
              aria-label="Paste ship names"
            />
            <div className="toolbar secondary">
              <button type="button" className="btn primary" onClick={applyPaste} disabled={!paste.trim()}>
                Mark pasted as owned
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setPaste('')
                  setPasteReport('')
                }}
              >
                Clear paste
              </button>
            </div>
            {pasteReport ? <pre className="paste-report">{pasteReport}</pre> : null}
          </section>

          <section className="panel paste-panel">
            <h2>Paste gear names</h2>
            <p className="section-lede">
              Paste gear from a note or spreadsheet — one per line or comma-separated.
            </p>
            <textarea
              className="paste-box"
              value={gearPaste}
              onChange={(e) => setGearPaste(e.target.value)}
              placeholder={'Prototype Triple 406mm MK7\nTriple 155mm SK C/28\nSG Radar\nTwin 40mm Bofors'}
              rows={4}
              aria-label="Paste gear names"
            />
            <div className="toolbar secondary">
              <button type="button" className="btn primary" onClick={applyGearPaste} disabled={!gearPaste.trim()}>
                Mark pasted gear owned
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setGearPaste('')
                  setGearPasteReport('')
                }}
              >
                Clear paste
              </button>
            </div>
            {gearPasteReport ? <pre className="paste-report">{gearPasteReport}</pre> : null}
          </section>
        </>
      ) : null}

      <div className="toolbar">
        <input
          className="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setVisibleCount(80)
          }}
          placeholder={tab === 'ships' ? (checklist ? 'Search remaining ships…' : 'Search ships…') : 'Search gear…'}
          aria-label="Search inventory"
        />
        <div className="seg">
          <button
            type="button"
            className={tab === 'ships' ? 'active' : ''}
            onClick={() => {
              setTab('ships')
              setVisibleCount(80)
            }}
          >
            Ships
          </button>
          <button
            type="button"
            className={tab === 'gear' ? 'active' : ''}
            onClick={() => {
              setTab('gear')
              setChecklist(false)
              setVisibleCount(80)
            }}
          >
            Gear
          </button>
        </div>
      </div>

      <div className="filter-row">
        <label>
          Show
          <select
            value={effectiveOwnFilter}
            disabled={checklist}
            onChange={(e) => setOwnFilter(e.target.value as OwnFilter)}
          >
            <option value="all">All</option>
            <option value="owned">Owned only</option>
            <option value="missing">Not owned</option>
          </select>
        </label>
        {tab === 'ships' ? (
          <>
            <label>
              Hull
              <select value={hull} onChange={(e) => setHull(e.target.value)}>
                <option value="all">All</option>
                {allHulls.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Faction
              <select value={faction} onChange={(e) => setFaction(e.target.value)}>
                <option value="all">All</option>
                {allFactions.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <label>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">All</option>
              {allGearCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Rarity
          <select value={rarity} onChange={(e) => setRarity(e.target.value)}>
            <option value="all">All</option>
            {allRarities.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="toolbar secondary">
        {!checklist ? (
          <>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                if (tab === 'ships') setShipsOwned(filteredIds, true)
                else setGearOwned(filteredIds, true)
                setMsg(`Marked ${filteredIds.length} filtered items as owned.`)
              }}
            >
              Own all filtered ({filteredIds.length})
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                if (tab === 'ships') setShipsOwned(filteredIds, false)
                else setGearOwned(filteredIds, false)
                setMsg(`Cleared ownership on ${filteredIds.length} filtered items.`)
              }}
            >
              Clear filtered
            </button>
          </>
        ) : null}
        <button type="button" className="btn ghost" onClick={download}>
          Export JSON
        </button>
        <label className="btn ghost file-btn">
          Import JSON
          <input
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              try {
                await upload(file)
                setMsg('Inventory imported.')
              } catch {
                setMsg('Could not import that file.')
              }
              e.target.value = ''
            }}
          />
        </label>
        <button
          type="button"
          className="btn danger"
          onClick={() => {
            if (confirm('Clear all inventory on this device?')) reset()
          }}
        >
          Reset
        </button>
      </div>
      {msg ? <p className="flash">{msg}</p> : null}
      <p className="fine-print">
        {checklist ? 'Checklist: ' : ''}
        Showing {tab === 'ships' ? visibleShips.length : visibleGear.length} of{' '}
        {tab === 'ships' ? filteredShips.length : filteredGear.length} filtered
        {tab === 'ships' ? ` (${ships.length} total ships)` : ` (${gear.length} total gear)`}.
      </p>

      {tab === 'ships' ? (
        <ul className={`check-list ${checklist ? 'checklist-mode' : ''}`}>
          {visibleShips.map((s) => {
            const owned = inventory.ships[s.id]?.owned
            return (
              <li key={s.id}>
                <label className={owned ? 'owned' : ''}>
                  <input
                    type="checkbox"
                    checked={Boolean(owned)}
                    onChange={() => toggleShip(s.id)}
                  />
                  <span className="name">
                    <Link to={`/ships/${s.id}`}>{s.name}</Link>
                  </span>
                  <span className="meta">
                    {s.hull} · {s.rarity} · {s.faction}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      ) : (
        <ul className="check-list">
          {visibleGear.map((g) => {
            const entry = inventory.gear[g.id]
            const owned = entry?.owned
            return (
              <li key={g.id}>
                <label className={owned ? 'owned' : ''}>
                  <input type="checkbox" checked={Boolean(owned)} onChange={() => toggleGear(g.id)} />
                  <span className="name">
                    <Link to={`/gear/${g.id}`}>{g.name}</Link>
                  </span>
                  <span className="meta">
                    {g.category} · {g.rarity}
                  </span>
                </label>
                {owned ? (
                  <input
                    className="count"
                    type="number"
                    min={1}
                    value={entry?.count ?? 1}
                    onChange={(e) => setGearCount(g.id, Number(e.target.value) || 0)}
                    aria-label={`${g.name} count`}
                  />
                ) : null}
              </li>
            )
          })}
        </ul>
      )}

      {(tab === 'ships' ? filteredShips.length : filteredGear.length) > visibleCount ? (
        <button type="button" className="btn ghost load-more" onClick={() => setVisibleCount((n) => n + 100)}>
          Show more
        </button>
      ) : null}

      {checklist && filteredShips.length === 0 ? (
        <p className="missing ok">Checklist clear for current filters — nice work.</p>
      ) : null}
    </div>
  )
}
