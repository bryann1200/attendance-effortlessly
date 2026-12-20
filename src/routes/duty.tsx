import { createFileRoute } from '@tanstack/react-router'
import Duty from '@/components/attendance/Duty'
import { usePortal } from '@/components/attendance/PortalContext'
export const Route = createFileRoute('/duty')({head:()=>({meta:[{title:'Late Coming Duty · Riverside SC'},{name:'description',content:'Plan your school council duty cycles and take daily attendance in a few taps.'},{property:'og:title',content:'Late Coming Duty · Riverside SC'},{property:'og:description',content:'Manage duty cycles and attendance.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:DutyPage})
function DutyPage(){const {members}=usePortal();return <div className="page-enter"><div className="attendance-screen duty-screen"><Duty members={members}/></div></div>}
