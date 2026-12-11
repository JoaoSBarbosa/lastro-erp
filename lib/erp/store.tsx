'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { initialModules } from './catalog'
import { initialPeople, orders as initialOrders } from './mock-data'
import type { ErpModule, Order, Person, Submodule } from './types'

type ErpStore = {
  modules: ErpModule[]
  people: Person[]
  orders: Order[]
  sidebarCollapsed: boolean
  setSidebarCollapsed: (v: boolean) => void
  saveModule: (module: ErpModule) => void
  deleteModule: (id: string) => void
  toggleModule: (id: string) => void
  saveSubmodule: (moduleId: string, submodule: Submodule) => void
  deleteSubmodule: (moduleId: string, submoduleId: string) => void
  moveSubmodule: (moduleId: string, submoduleId: string, direction: -1 | 1) => void
  savePerson: (person: Person) => void
  deletePeople: (ids: string[]) => void
  setPeopleStatus: (ids: string[], status: Person['status']) => void
  setAccess: (personId: string, access: string[]) => void
  saveOrder: (order: Order) => void
  deleteOrders: (ids: string[]) => void
}

const ErpContext = createContext<ErpStore | null>(null)

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const [modules, setModules] = useState(initialModules)
  const [people, setPeople] = useState(initialPeople)
  const [orders, setOrders] = useState(initialOrders)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const saveModule = useCallback((module: ErpModule) => {
    setModules((list) =>
      list.some((m) => m.id === module.id)
        ? list.map((m) => (m.id === module.id ? module : m))
        : [...list, module],
    )
  }, [])

  const deleteModule = useCallback((id: string) => {
    setModules((list) => list.filter((m) => m.id !== id))
  }, [])

  const toggleModule = useCallback((id: string) => {
    setModules((list) => list.map((m) => (m.id === id ? { ...m, active: !m.active } : m)))
  }, [])

  const saveSubmodule = useCallback((moduleId: string, submodule: Submodule) => {
    setModules((list) =>
      list.map((m) => {
        if (m.id !== moduleId) return m
        const exists = m.submodules.some((s) => s.id === submodule.id)
        return {
          ...m,
          submodules: exists
            ? m.submodules.map((s) => (s.id === submodule.id ? submodule : s))
            : [...m.submodules, submodule],
        }
      }),
    )
  }, [])

  const deleteSubmodule = useCallback((moduleId: string, submoduleId: string) => {
    setModules((list) =>
      list.map((m) =>
        m.id === moduleId ? { ...m, submodules: m.submodules.filter((s) => s.id !== submoduleId) } : m,
      ),
    )
  }, [])

  const moveSubmodule = useCallback((moduleId: string, submoduleId: string, direction: -1 | 1) => {
    setModules((list) =>
      list.map((m) => {
        if (m.id !== moduleId) return m
        const index = m.submodules.findIndex((s) => s.id === submoduleId)
        const target = index + direction
        if (index < 0 || target < 0 || target >= m.submodules.length) return m
        const next = [...m.submodules]
        ;[next[index], next[target]] = [next[target], next[index]]
        return { ...m, submodules: next }
      }),
    )
  }, [])

  const savePerson = useCallback((person: Person) => {
    setPeople((list) =>
      list.some((p) => p.id === person.id)
        ? list.map((p) => (p.id === person.id ? person : p))
        : [person, ...list],
    )
  }, [])

  const deletePeople = useCallback((ids: string[]) => {
    setPeople((list) => list.filter((p) => !ids.includes(p.id)))
  }, [])

  const setPeopleStatus = useCallback((ids: string[], status: Person['status']) => {
    setPeople((list) => list.map((p) => (ids.includes(p.id) ? { ...p, status } : p)))
  }, [])

  const setAccess = useCallback((personId: string, access: string[]) => {
    setPeople((list) => list.map((p) => (p.id === personId ? { ...p, access } : p)))
  }, [])

  const saveOrder = useCallback((order: Order) => {
    setOrders((list) =>
      list.some((o) => o.id === order.id)
        ? list.map((o) => (o.id === order.id ? order : o))
        : [order, ...list],
    )
  }, [])

  const deleteOrders = useCallback((ids: string[]) => {
    setOrders((list) => list.filter((o) => !ids.includes(o.id)))
  }, [])

  const value = useMemo(
    () => ({
      modules,
      people,
      orders,
      sidebarCollapsed,
      setSidebarCollapsed,
      saveModule,
      deleteModule,
      toggleModule,
      saveSubmodule,
      deleteSubmodule,
      moveSubmodule,
      savePerson,
      deletePeople,
      setPeopleStatus,
      setAccess,
      saveOrder,
      deleteOrders,
    }),
    [
      modules,
      people,
      orders,
      sidebarCollapsed,
      saveModule,
      deleteModule,
      toggleModule,
      saveSubmodule,
      deleteSubmodule,
      moveSubmodule,
      savePerson,
      deletePeople,
      setPeopleStatus,
      setAccess,
      saveOrder,
      deleteOrders,
    ],
  )

  return <ErpContext.Provider value={value}>{children}</ErpContext.Provider>
}

export function useErp() {
  const ctx = useContext(ErpContext)
  if (!ctx) throw new Error('useErp deve ser usado dentro de ErpProvider')
  return ctx
}
