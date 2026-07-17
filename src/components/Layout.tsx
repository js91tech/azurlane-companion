import { NavLink, Outlet } from 'react-router-dom'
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

export function Layout() {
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
      </header>
      <ShipBackdrop />
      <div className="content-stage">
        <ContentWallpaper />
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
