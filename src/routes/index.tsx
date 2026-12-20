import { createFileRoute, Link } from '@tanstack/react-router'
import { useRef, useState, type PointerEvent } from 'react'

export const Route = createFileRoute('/')({
 head: () => ({ meta: [{title:'Riverside SC'}, {name:'description',content:'Choose Late Coming Duty, SC Sessions or Councillors.'}, {property:'og:title',content:'Riverside SC'}, {property:'og:description',content:'Your student council attendance portal.'}, {property:'og:type',content:'website'}, {name:'twitter:card',content:'summary_large_image'}] }),
 component: SectionDeck,
})
const sections = [
 { to: '/duty', title: 'Late Coming\nDuty', label: 'Late Coming Duty', style: 'duty' },
 { to: '/events', title: 'SC\nSessions', label: 'SC Sessions', style: 'sessions' },
 { to: '/members', title: 'Councillors', label: 'Councillors', style: 'councillors' },
] as const

function SectionDeck() {
 const [active, setActive] = useState(0)
 const [drag, setDrag] = useState(0)
 const start = useRef<{x:number; y:number; id:number} | null>(null)
 const moved = useRef(false)
 const choose = (offset:number) => { setActive(index => (index + offset + sections.length) % sections.length); setDrag(0) }
 function down(e:PointerEvent<HTMLAnchorElement>) {
  if (e.button !== 0) return
  start.current = { x:e.clientX, y:e.clientY, id:e.pointerId }
  moved.current = false
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e:PointerEvent<HTMLAnchorElement>) {
  const origin = start.current
  if (!origin || origin.id !== e.pointerId) return
  const dx = e.clientX - origin.x
  if (Math.abs(dx) > 8) moved.current = true
  if (Math.abs(dx) > Math.abs(e.clientY - origin.y)) setDrag(Math.max(-180, Math.min(180, dx)))
 }
 function up(e:PointerEvent<HTMLAnchorElement>) {
  const origin = start.current
  if (!origin) return
  const dx = e.clientX - origin.x, dy = e.clientY - origin.y
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) choose(dx < 0 ? 1 : -1)
  else setDrag(0)
  start.current = null
 }
 return <main className="invite-home" aria-label="Choose a council section">
  <div className="invite-picker" role="region" aria-roledescription="carousel" aria-label="Council sections">
   <div className="invite-stack">
    {sections.map((section,index) => {
     const depth = (index - active + sections.length) % sections.length
     return <Link key={section.to} to={section.to} draggable={false} onDragStart={e=>e.preventDefault()} aria-label={'Open ' + section.label} aria-hidden={depth!==0} tabIndex={depth===0 ? 0 : -1} className={'invite-card invite-' + section.style} data-depth={depth}
      style={{zIndex:sections.length-depth,transform:depth===0 ? `translateX(${drag}px) rotate(${drag/35}deg)` : `translateY(${depth*15}px) scale(${1-depth*.045}) rotate(${depth===1 ? -3 : 3}deg)`}}
      onPointerDown={depth===0 ? down : undefined} onPointerMove={depth===0 ? move : undefined} onPointerUp={depth===0 ? up : undefined}
      onPointerCancel={() => {start.current=null;setDrag(0);moved.current=true}}
      onClick={e=>{if(depth!==0 || moved.current){e.preventDefault();moved.current=false}}}
      onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(e.key==='ArrowRight'?1:-1)}}}>
      <span className="invite-school">Riverside SC</span><span className="invite-title">{section.title}</span><span className="invite-open">Tap to open</span>
     </Link>
    })}
   </div>
   <div className="invite-pagination" aria-label="Choose section">{sections.map((section,index)=><button key={section.to} aria-label={'Choose '+section.label} aria-pressed={active===index} onClick={()=>{setActive(index);setDrag(0)}}><span/></button>)}</div>
   <p className="invite-hint">Swipe to choose</p>
   <span className="sr-only" aria-live="polite">{sections[active]?.label}</span>
  </div>
 </main>
}
