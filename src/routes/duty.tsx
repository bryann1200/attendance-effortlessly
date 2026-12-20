import { createFileRoute } from '@tanstack/react-router'
import Duty from '@/components/attendance/Duty'
import { SectionIntro } from '@/components/attendance/Presentation'
import { usePortal } from '@/components/attendance/PortalContext'
import { ConnectionNotice } from '@/components/attendance/PortalShell'
export const Route = createFileRoute('/duty')({head:()=>({meta:[{title:'Late Coming Duty · Riverside SC'},{name:'description',content:'Plan your school council duty cycles and take daily attendance in a few taps.'},{property:'og:title',content:'Late Coming Duty · Riverside SC'},{property:'og:description',content:'Your duty day, taken care of.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:DutyPage})
function DutyPage(){const {members}=usePortal();return <div className="page-enter"><SectionIntro eyebrow="SHOWING UP, WEEK BY WEEK" title="Duty, without the fuss." subtitle="Plan your cycle. Pick your team. Check everyone in."/><div className="attendance-screen duty-screen"><Duty members={members}/></div><ConnectionNotice/></div>}
