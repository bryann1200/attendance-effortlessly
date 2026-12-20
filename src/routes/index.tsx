import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ArrowRight, CalendarCheck2, CalendarDays, UsersRound, ChevronRight } from 'lucide-react'
import { usePortal } from '@/components/attendance/PortalContext'
import { ConnectionNotice } from '@/components/attendance/PortalShell'

export const Route = createFileRoute('/')({
 head: () => ({ meta: [{title:'Overview · Riverside SC'}, {name:'description',content:'Your Riverside Student Council attendance workspace. Take duty attendance, manage sessions and see your council at a glance.'}, {property:'og:title',content:'Overview · Riverside SC'}, {property:'og:description',content:'A calmer way to keep your council connected.'}, {property:'og:type',content:'website'}, {name:'twitter:card',content:'summary_large_image'}] }),
 component: Overview,
})
function Overview() {
 const { members, cycles, sessions, error, loading, reload } = usePortal()
 const [date, setDate] = useState('YOUR COUNCIL, CONNECTED')
 useEffect(() => { setDate(new Date().toLocaleDateString('en-SG',{weekday:'long', day:'numeric', month:'long', year:'numeric'}).toUpperCase()) }, [])
 const sections = [
  { to: '/duty', title: 'Late Coming Duty', description: 'Plan your team and take duty attendance.', count: cycles, unit: 'duty cycles', icon: CalendarCheck2, tone: 'blue' },
  { to: '/events', title: 'SC Sessions', description: 'Meetings, events and training. All together.', count: sessions, unit: 'sessions', icon: CalendarDays, tone: 'purple' },
  { to: '/members', title: 'Councillors', description: 'Your people, departments and attendance.', count: loading || error ? null : members.length, unit: 'councillors', icon: UsersRound, tone: 'orange' },
 ] as const
 return <div className="overview page-enter">
  <div className="overview-heading"><div><div className="eyebrow">{date}</div><h1>Your council<span>.</span></h1><p>Choose a section. Get straight to it.</p></div></div>
  <nav className="home-section-cards" aria-label="Council sections">
   {sections.map(section => <Link key={section.to} to={section.to} className="home-section-card" aria-label={section.title}>
    <div className="section-card-top"><span className={'section-card-icon ' + section.tone}><section.icon size={28} strokeWidth={1.8}/></span><ChevronRight size={20} className="section-card-chevron"/></div>
    <h2>{section.title}</h2><p>{section.description}</p>
    <div className="section-card-bottom"><span><b>{section.count ?? '—'}</b> {section.unit}</span><ArrowRight size={19}/></div>
   </Link>)}
  </nav>
  <ConnectionNotice/>{error && !loading && <div className="home-error"><span>Your live council totals will appear once connected.</span><button onClick={reload}>Refresh</button></div>}
 </div>
}
