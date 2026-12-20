import { AlertCircle, RefreshCw, CalendarDays } from 'lucide-react'
import { connected } from './lib'

export function LoadState({ loading, error, retry }: { loading: boolean; error?: string; retry?: () => void }) {
  if (loading) return <div className="loading-state" role="status"><div className="skeleton" /><div className="skeleton short" /><span>Getting everything ready…</span></div>
  return <div className="load-state" role="status"><span className="empty-icon"><AlertCircle size={26} /></span><h3>{connected ? 'Let’s try that again' : 'Your council is not connected yet'}</h3><p>{connected ? 'We couldn’t load your records. Check your connection and try again.' : 'Add the original Supabase public key to load your school’s records. Nothing has been changed in your existing project.'}</p>{retry && connected && <button className="b grey" onClick={retry}><RefreshCw size={16} /> Try again</button>}{error && connected && <details><summary>Connection details</summary><p>{error}</p></details>}</div>
}

export function SectionIntro({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
 return <div className="section-intro"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>
}
export function AttendanceGuide() {
 return <div className="schedule-empty"><div className="empty-calendar"><CalendarDays size={27} strokeWidth={1.6}/></div><h3>A simple rhythm for every duty day.</h3><p>Open a cycle. Choose the duty day.<br/>Mark your team and save attendance.</p></div>
}
