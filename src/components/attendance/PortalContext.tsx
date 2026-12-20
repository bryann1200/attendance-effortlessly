import { createContext, useContext, type ReactNode } from 'react'
import { db, ok, useAsync, type Member } from './lib'

const PortalContext = createContext<{ members: Member[]; loading: boolean; error: string; reload: () => void; cycles: number | null; sessions: number | null }>({ members: [], loading: true, error: '', reload() {}, cycles: null, sessions: null })
export function PortalProvider({ children }: { children: ReactNode }) {
 const { data: members, loading, error, reload } = useAsync<Member[]>(async () =>
  (ok(await db.from('members').select('*')) as Member[]).sort((a,b) => a.sec - b.sec || a.name.localeCompare(b.name)))
 const counts = useAsync(async () => ({
  cycles: (await db.from('duty_cycles').select('*', { count: 'exact', head: true })).count ?? 0,
  sessions: (await db.from('sessions').select('*', { count: 'exact', head: true })).count ?? 0,
 }))
 return <PortalContext.Provider value={{ members: members ?? [], loading, error, reload, cycles: counts.data?.cycles ?? null, sessions: counts.data?.sessions ?? null }}>{children}</PortalContext.Provider>
}
export const usePortal = () => useContext(PortalContext)
