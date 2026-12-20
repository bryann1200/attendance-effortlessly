import { connected } from './lib'

export function LoadState({ loading, error, retry }: { loading: boolean; error?: string; retry?: () => void }) {
  if (loading) return <div className="loading-state" role="status"><div className="skeleton" /><div className="skeleton short" /><span>Loading…</span></div>
  return <div className="load-state" role="status"><h3>{connected ? 'Unable to load records' : 'School connection needed'}</h3><p>{connected ? 'We couldn’t load your records. Check your connection and try again.' : 'Add your school’s Supabase public key to load existing records.'}</p>{retry && connected && <button className="b grey" onClick={retry}>Try again</button>}{error && connected && <details><summary>Connection details</summary><p>{error}</p></details>}</div>
}

export function SectionIntro({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
 return <div className="section-intro"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>
}
export function AttendanceGuide() {
 return <div className="schedule-empty"><h3>A simple rhythm for every duty day.</h3><p>Open a cycle. Choose the duty day.<br/>Mark your team and save attendance.</p></div>
}
