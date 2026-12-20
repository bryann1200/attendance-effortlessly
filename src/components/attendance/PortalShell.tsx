import { Link, useLocation } from '@tanstack/react-router'
import { useEffect, useState, type ReactNode } from 'react'
import { LayoutGrid, CalendarCheck2, CalendarDays, UsersRound, GraduationCap, Sun, Moon, Monitor, ChevronRight, Check, SlidersHorizontal, ArrowUpRight } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog'
import { PortalProvider } from './PortalContext'
import { connected } from './lib'

const navigation = [
 { to: '/', label: 'Overview', mobile: 'Home', icon: LayoutGrid },
 { to: '/duty', label: 'Late Coming Duty', mobile: 'Duty', icon: CalendarCheck2 },
 { to: '/events', label: 'SC Sessions', mobile: 'Sessions', icon: CalendarDays },
 { to: '/members', label: 'Councillors', mobile: 'Council', icon: UsersRound },
] as const

export default function PortalShell({ children }: { children: ReactNode }) {
 const pathname = useLocation({ select: s => s.pathname })
 const [theme, setTheme] = useState('system')
 const [hydrated, setHydrated] = useState(false)
 useEffect(() => { setTheme(localStorage.getItem('riverside-appearance') || 'system'); setHydrated(true) }, [])
 useEffect(() => {
  if (!hydrated) return
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const apply = () => document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && media.matches))
  apply(); localStorage.setItem('riverside-appearance', theme)
  media.addEventListener('change', apply)
  return () => media.removeEventListener('change', apply)
 }, [theme, hydrated])
 useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
 const appearance = <Dialog><DialogTrigger asChild><button className="appearance-button" aria-label="Appearance settings"><SlidersHorizontal size={18}/><span>Appearance</span><ChevronRight size={16}/></button></DialogTrigger><DialogContent className="appearance-dialog"><DialogTitle>Make yourself at home.</DialogTitle><DialogDescription>Choose the look that feels right. System follows your device.</DialogDescription><div className="appearance-options">{[{id:'light', label:'Light', icon:Sun},{id:'dark',label:'Dark',icon:Moon},{id:'system',label:'System',icon:Monitor}].map(t => <button aria-pressed={theme===t.id} className={theme===t.id ? 'selected' : ''} key={t.id} onClick={() => setTheme(t.id)}><t.icon size={25}/><span>{t.label}</span>{theme===t.id && <Check size={15}/>}</button>)}</div></DialogContent></Dialog>
 if (pathname === "/") return <PortalProvider>{children}</PortalProvider>
 return <PortalProvider><div className="portal-shell">
  <aside className="sidebar"><Link to="/" className="brand"><span className="brand-mark"><GraduationCap size={25} strokeWidth={1.8}/></span><span>Riverside<span className="brand-sub">STUDENT COUNCIL</span></span></Link><div className="workspace-label">YOUR WORKSPACE</div><nav aria-label="Main navigation">{navigation.map(n => <Link to={n.to} key={n.to} className={pathname===n.to ? 'nav-link active' : 'nav-link'}><n.icon size={21} strokeWidth={pathname===n.to ? 2 : 1.7}/><span>{n.label}</span>{pathname===n.to && <span className="nav-dot"/>}</Link>)}</nav><div className="sidebar-note"><span className="note-symbol">✳</span><h3>Small actions.<br/>Stronger council.</h3><p>Showing up makes<br/>all the difference.</p></div><div className="sidebar-bottom">{appearance}<div className="school-account"><span className="school-avatar">RS</span><span><b>Riverside SC</b><small>Attendance portal</small></span><span className="account-dot"/></div></div></aside>
  <div className="main-column"><header className="topbar"><span className="breadcrumb">Workspace <ChevronRight size={13}/><b>{navigation.find(n => n.to===pathname)?.label || 'Overview'}</b></span><Link to="/" className="mobile-brand"><GraduationCap size={24}/> Riverside SC</Link><div className="topbar-right"><span className="workspace-badge"><span/> Student Council</span><span className="top-avatar">RS</span><div className="mobile-appearance">{appearance}</div></div></header><main className="portal-main">{children}</main><footer className="portal-footer"><span>Made for showing up.</span><span>Riverside Student Council <ArrowUpRight size={12}/></span></footer></div>
  <nav className="bottom-nav" aria-label="Phone navigation">{navigation.map(n=><Link key={n.to} to={n.to} className={pathname===n.to ? 'active' : ''}><n.icon size={23} strokeWidth={pathname===n.to ? 2.2 : 1.7}/><span>{n.mobile}</span></Link>)}</nav>
 </div></PortalProvider>
}

export function ConnectionNotice() {
 if (connected) return null
 return <div className="connection-notice"><span className="connection-dot"/><span><b>Waiting for your school connection</b><small>The original Supabase public key wasn’t included in the upload.</small></span></div>
}
