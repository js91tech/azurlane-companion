import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { loadPrefs, savePrefs, type AppPrefs } from '../lib/prefs'
import { ContentWallpaper } from './ContentWallpaper'
import { ShipBackdrop } from './ShipBackdrop'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/inventory', label: 'Inventory' },
  { to: '/gear', label: 'Gear' },
  { to: '/fleets', label: 'Fleets' },
  { to: '/stages', label: 'Stages' },
  { to: '/progress', label: 'Progress' },
]

const WALLPAPER_CYCLE: AppPrefs['wallpaper'][] = ['soft', 'on', 'off']

export function Layout() {
  const [prefs, setPrefs] = useState<AppPrefs>(() => loadPrefs())

  const cycleWallpaper = () => {
    const i = WALLPAPER_CYCLE.indexOf(prefs.wallpaper)
    const next = WALLPAPER_CYCLE[(i + 1) % WALLPAPER_CYCLE.length]
    const updated = { ...prefs, wallpaper: next }
    setPrefs(updated)
    savePrefs(updated)
  }

  return (
    <div className="app-shell">
      <div className="ambient" aria-hidden>
        <div className="ambient-glow ambient-glow-a" />
        <div className="ambient-glow ambient-glow-b" />
        <div className="ambient-grid" />
      </div>
      <header className="topbar">
        <NavLink to="/" className="brand">
          <img className="brand-mark" src="/pwa-192.png" alt="" width={36} height={36} />
          <span className="brand-text">
            <span className="brand-title">Azur Lane</span>
            <span className="brand-sub">Companion</span>
          </span>
        </NavLink>
        <nav className="nav" aria-label="Primary">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          className="btn ghost wallpaper-toggle"
          onClick={cycleWallpaper}
          title="Cycle wallpaper intensity"
        >
          BG: {prefs.wallpaper}
        </button>
      </header>
      <ShipBackdrop />
      <div className="content-stage">
        <ContentWallpaper intensity={prefs.wallpaper} />
        <main className="main">
          <Outlet />
        </main>
      </div>
      <footer className="footer">
        Fan-made dockyard aide · Not affiliated with Yostar / Manjuu
      </footer>
    </div>
  )
}
