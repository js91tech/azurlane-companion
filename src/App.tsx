import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { InventoryProvider } from './context/InventoryContext'
import { useInventory } from './hooks/useInventory'
import { HomePage } from './pages/HomePage'

const InventoryPage = lazy(() =>
  import('./pages/InventoryPage').then((m) => ({ default: m.InventoryPage })),
)
const GearPage = lazy(() => import('./pages/GearPage').then((m) => ({ default: m.GearPage })))
const GearDetailPage = lazy(() =>
  import('./pages/GearDetailPage').then((m) => ({ default: m.GearDetailPage })),
)
const ShipDetailPage = lazy(() =>
  import('./pages/ShipDetailPage').then((m) => ({ default: m.ShipDetailPage })),
)
const FleetsPage = lazy(() => import('./pages/FleetsPage').then((m) => ({ default: m.FleetsPage })))
const StagesPage = lazy(() => import('./pages/StagesPage').then((m) => ({ default: m.StagesPage })))
const ProgressPage = lazy(() =>
  import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage })),
)

function PageFallback() {
  return (
    <div className="page">
      <p className="fine-print">Loading…</p>
    </div>
  )
}

export default function App() {
  const inv = useInventory()

  return (
    <InventoryProvider inventory={inv.inventory}>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<Layout />}>
              <Route
                index
                element={
                  <HomePage
                    inventory={inv.inventory}
                    ownedShipCount={inv.ownedShipCount}
                    ownedGearCount={inv.ownedGearCount}
                  />
                }
              />
              <Route
                path="inventory"
                element={
                  <InventoryPage
                    inventory={inv.inventory}
                    toggleShip={inv.toggleShip}
                    setShipsOwned={inv.setShipsOwned}
                    toggleGear={inv.toggleGear}
                    setGearOwned={inv.setGearOwned}
                    setGearCount={inv.setGearCount}
                    reset={inv.reset}
                    replaceInventory={inv.replaceInventory}
                    download={inv.download}
                    upload={inv.upload}
                    ownedShipCount={inv.ownedShipCount}
                    ownedGearCount={inv.ownedGearCount}
                  />
                }
              />
              <Route path="gear" element={<GearPage inventory={inv.inventory} />} />
              <Route
                path="gear/:id"
                element={
                  <GearDetailPage
                    inventory={inv.inventory}
                    toggleGear={inv.toggleGear}
                    setGearCount={inv.setGearCount}
                  />
                }
              />
              <Route
                path="ships/:id"
                element={<ShipDetailPage inventory={inv.inventory} toggleShip={inv.toggleShip} />}
              />
              <Route path="fleets" element={<FleetsPage inventory={inv.inventory} />} />
              <Route path="stages" element={<StagesPage inventory={inv.inventory} />} />
              <Route path="progress" element={<ProgressPage inventory={inv.inventory} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </InventoryProvider>
  )
}
