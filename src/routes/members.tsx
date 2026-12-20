import { createFileRoute } from '@tanstack/react-router'
import Members from '@/components/attendance/Members'
import { SectionIntro } from '@/components/attendance/Presentation'
import { usePortal } from '@/components/attendance/PortalContext'
import { ConnectionNotice } from '@/components/attendance/PortalShell'
export const Route = createFileRoute('/members')({head:()=>({meta:[{title:'Councillors · Riverside SC'},{name:'description',content:'Your Riverside councillors, department information and attendance history in one place.'},{property:'og:title',content:'Councillors · Riverside SC'},{property:'og:description',content:'One council. Many voices. Get to know your team.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:MembersPage})
function MembersPage(){const {members,reload}=usePortal();return <div className="page-enter"><SectionIntro eyebrow="ONE COUNCIL. MANY VOICES." title="The people who make it." subtitle="Your team, their departments, and every time they’ve shown up."/><div className="attendance-screen members-screen"><Members members={members} reload={reload}/></div><ConnectionNotice/></div>}
