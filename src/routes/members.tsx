import { createFileRoute } from '@tanstack/react-router'
import Members from '@/components/attendance/Members'
import { usePortal } from '@/components/attendance/PortalContext'
export const Route = createFileRoute('/members')({head:()=>({meta:[{title:'Councillors · Riverside SC'},{name:'description',content:'Your Riverside councillors, department information and attendance history in one place.'},{property:'og:title',content:'Councillors · Riverside SC'},{property:'og:description',content:'View councillors and attendance history.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:MembersPage})
function MembersPage(){const {members,reload}=usePortal();return <div className="page-enter"><div className="attendance-screen members-screen"><Members members={members} reload={reload}/></div></div>}
