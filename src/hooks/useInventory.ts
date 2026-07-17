import { useCallback, useEffect, useState } from 'react'
import {
  emptyInventory,
  exportInventory,
  importInventory,
  loadInventory,
  saveInventory,
} from '../lib/inventory'
import type { InventoryState } from '../types'

export function useInventory() {
  const [inventory, setInventory] = useState<InventoryState>(() => loadInventory())

  useEffect(() => {
    saveInventory(inventory)
  }, [inventory])

  const toggleShip = useCallback((id: string) => {
    setInventory((prev) => {
      const current = prev.ships[id]?.owned ?? false
      return {
        ...prev,
        ships: {
          ...prev.ships,
          [id]: { ...prev.ships[id], owned: !current },
        },
      }
    })
  }, [])

  const setShipsOwned = useCallback((ids: string[], owned: boolean) => {
    if (ids.length === 0) return
    setInventory((prev) => {
      const ships = { ...prev.ships }
      for (const id of ids) {
        ships[id] = { ...ships[id], owned }
      }
      return { ...prev, ships }
    })
  }, [])

  const toggleGear = useCallback((id: string) => {
    setInventory((prev) => {
      const current = prev.gear[id]?.owned ?? false
      const count = current ? 0 : Math.max(1, prev.gear[id]?.count ?? 1)
      return {
        ...prev,
        gear: {
          ...prev.gear,
          [id]: { ...prev.gear[id], owned: !current, count },
        },
      }
    })
  }, [])

  const setGearOwned = useCallback((ids: string[], owned: boolean) => {
    if (ids.length === 0) return
    setInventory((prev) => {
      const gear = { ...prev.gear }
      for (const id of ids) {
        gear[id] = {
          ...gear[id],
          owned,
          count: owned ? Math.max(1, gear[id]?.count ?? 1) : 0,
        }
      }
      return { ...prev, gear }
    })
  }, [])

  const setGearCount = useCallback((id: string, count: number) => {
    setInventory((prev) => ({
      ...prev,
      gear: {
        ...prev.gear,
        [id]: {
          ...prev.gear[id],
          owned: count > 0,
          count: Math.max(0, count),
        },
      },
    }))
  }, [])

  const reset = useCallback(() => setInventory(emptyInventory()), [])

  const replaceInventory = useCallback((state: InventoryState) => {
    setInventory({
      ships: state.ships ?? {},
      gear: state.gear ?? {},
      updatedAt: new Date().toISOString(),
    })
  }, [])

  const download = useCallback(() => {
    const blob = new Blob([exportInventory(inventory)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `azurlane-inventory-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [inventory])

  const upload = useCallback(async (file: File) => {
    const text = await file.text()
    setInventory(importInventory(text))
  }, [])

  const ownedShipCount = Object.values(inventory.ships).filter((s) => s.owned).length
  const ownedGearCount = Object.values(inventory.gear).filter((g) => g.owned).length

  return {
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
  }
}
