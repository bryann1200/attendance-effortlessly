import { Link, useLocation } from '@tanstack/react-router'
import { useEffect, useState, type ReactNode } from 'react'
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog'
import { PortalProvider } from './PortalContext'
import { connected } from './lib'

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
 const appearance = <Dialog><DialogTrigger asChild><button className="quiet-appearance" aria-label="Appearance settings">Appearance</button></DialogTrigger><DialogContent className="appearance-dialog"><DialogTitle>Appearance</DialogTitle><DialogDescription>Use light, dark, or your device setting.</DialogDescription><div className="quiet-theme-options">{[{id:'light', label:'Light'},{id:'dark',label:'Dark'},{id:'system',label:'System'}].map(t => <button aria-pressed={theme===t.id} key={t.id} onClick={() => setTheme(t.id)}>{t.label}</button>)}</div></DialogContent></Dialog>
 if (pathname === "/") return <PortalProvider>{children}</PortalProvider>
 return <PortalProvider><div className="minimal-portal">
  <header className="minimal-header"><Link to="/" aria-label="Sections" className="quiet-home">Sections</Link><span>Riverside SC</span>{appearance}</header>
  <main className="minimal-main">{children}</main>
 </div></PortalProvider>
}

export function ConnectionNotice() {
 if (connected) return null
 return <p className="quiet-connection" role="status">School connection not configured.</p>
}
