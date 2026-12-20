import { createFileRoute } from '@tanstack/react-router'
import Events from '@/components/attendance/Events'
import { usePortal } from '@/components/attendance/PortalContext'
export const Route = createFileRoute('/events')({head:()=>({meta:[{title:'SC Sessions · Riverside SC'},{name:'description',content:'Manage Riverside Student Council meetings, events and training attendance.'},{property:'og:title',content:'SC Sessions · Riverside SC'},{property:'og:description',content:'Manage meetings, events and training attendance.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:EventsPage})
function EventsPage(){const {members}=usePortal();return <div className="page-enter"><div className="attendance-screen events-screen"><Events members={members}/></div></div>}
