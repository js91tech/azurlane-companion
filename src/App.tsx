import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { InventoryProvider } from './context/InventoryContext'
import { useInventory } from './hooks/useInventory'
import { FleetsPage } from './pages/FleetsPage'
import { GearDetailPage } from './pages/GearDetailPage'
import { GearPage } from './pages/GearPage'
import { HomePage } from './pages/HomePage'
import { InventoryPage } from './pages/InventoryPage'
import { ProgressPage } from './pages/ProgressPage'
import { ShipDetailPage } from './pages/ShipDetailPage'
import { StagesPage } from './pages/StagesPage'

export default function App() {
  const inv = useInventory()

  return (
    <InventoryProvider inventory={inv.inventory}>
      <BrowserRouter>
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
      </BrowserRouter>
    </InventoryProvider>
  )
}
