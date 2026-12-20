import { createFileRoute } from '@tanstack/react-router'
import Events from '@/components/attendance/Events'
import { SectionIntro } from '@/components/attendance/Presentation'
import { usePortal } from '@/components/attendance/PortalContext'
import { ConnectionNotice } from '@/components/attendance/PortalShell'
export const Route = createFileRoute('/events')({head:()=>({meta:[{title:'SC Sessions · Riverside SC'},{name:'description',content:'Manage Riverside Student Council meetings, events and training attendance.'},{property:'og:title',content:'SC Sessions · Riverside SC'},{property:'og:description',content:'Better when we’re together. Manage your council sessions.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:EventsPage})
function EventsPage(){const {members}=usePortal();return <div className="page-enter"><SectionIntro eyebrow="BETTER WHEN WE’RE TOGETHER" title="Bring everyone together." subtitle="Meetings, events, and all the moments that make a council."/><div className="attendance-screen events-screen"><Events members={members}/></div><ConnectionNotice/></div>}
