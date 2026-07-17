import { createContext, useContext, type ReactNode } from 'react'
import type { InventoryState } from '../types'

export interface InventoryContextValue {
  inventory: InventoryState
}

const InventoryContext = createContext<InventoryContextValue | null>(null)

export function InventoryProvider({
  inventory,
  children,
}: {
  inventory: InventoryState
  children: ReactNode
}) {
  return <InventoryContext.Provider value={{ inventory }}>{children}</InventoryContext.Provider>
}

export function useInventoryContext() {
  return useContext(InventoryContext)
}
