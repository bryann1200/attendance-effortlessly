import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState, type PointerEvent } from 'react'

const sections = [
 { to: '/duty', title: 'Late Coming\nDuty', label: 'Late Coming Duty', style: 'duty' },
 { to: '/events', title: 'SC\nSessions', label: 'SC Sessions', style: 'sessions' },
 { to: '/members', title: 'Councillors', label: 'Councillors', style: 'councillors' },
] as const

export default function SectionDeck({ expanded, pathname }: { expanded: boolean; pathname: string }) {
 const pathIndex = sections.findIndex(section => section.to === pathname)
 const [active, setActive] = useState(pathIndex >= 0 ? pathIndex : 0)
 const [drag, setDrag] = useState(0)
 const start = useRef<{x:number; y:number; id:number} | null>(null)
 const moved = useRef(false)

 useEffect(() => {
  if (pathIndex >= 0) setActive(pathIndex)
  setDrag(0)
  start.current = null
 }, [pathIndex, pathname])

 const current = pathIndex >= 0 ? pathIndex : active
 const choose = (offset:number) => {
  setActive(index => (index + offset + sections.length) % sections.length)
  setDrag(0)
 }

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

 return <div className={expanded ? 'section-deck invite-home' : 'section-deck section-switcher'} role={expanded ? 'main' : undefined} aria-label={expanded ? 'Choose a council section' : undefined}>
  <div className="invite-picker" role={expanded ? 'region' : 'navigation'} aria-roledescription={expanded ? 'carousel' : undefined} aria-label={expanded ? 'Council sections' : 'Switch section'}>
   <div className="invite-stack">
    {sections.map((section,index) => {
     const depth = (index - active + sections.length) % sections.length
     const isCurrent = index === current
     const transform = expanded
      ? depth === 0 ? `translateX(${drag}px) rotate(${drag/35}deg)` : `translateY(${depth*15}px) scale(${1-depth*.045}) rotate(${depth===1 ? -3 : 3}deg)`
      : isCurrent ? 'translateY(-8px)' : 'translateY(2px) scale(.96)'
     return <Link key={section.to} to={section.to} draggable={false} onDragStart={e=>e.preventDefault()}
      aria-label={'Open ' + section.label} aria-current={!expanded && isCurrent ? 'page' : undefined}
      aria-hidden={expanded && depth!==0} tabIndex={!expanded || depth===0 ? 0 : -1}
      className={'invite-card invite-' + section.style} data-depth={depth} data-current={!expanded && isCurrent ? 'true' : 'false'}
      style={{zIndex:expanded ? sections.length-depth : isCurrent ? 3 : 1,transform}}
      onPointerDown={expanded && depth===0 ? down : undefined} onPointerMove={expanded && depth===0 ? move : undefined} onPointerUp={expanded && depth===0 ? up : undefined}
      onPointerCancel={() => {start.current=null;setDrag(0);moved.current=true}}
      onClick={e=>{if(expanded && (depth!==0 || moved.current)){e.preventDefault();moved.current=false}}}
      onKeyDown={e=>{if(expanded && (e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();choose(e.key==='ArrowRight'?1:-1)}}}>
      <span className="invite-school">Riverside SC</span><span className="invite-title">{section.title}</span><span className="invite-open">{expanded ? 'Tap to open' : isCurrent ? 'Current' : 'Open'}</span>
     </Link>
    })}
   </div>
   {expanded && <>
    <div className="invite-pagination" aria-label="Choose section">{sections.map((section,index)=><button key={section.to} aria-label={'Choose '+section.label} aria-pressed={active===index} onClick={()=>{setActive(index);setDrag(0)}}><span/></button>)}</div>
    <p className="invite-hint">Swipe to choose</p>
    <span className="sr-only" aria-live="polite">{sections[active]?.label}</span>
   </>}
  </div>
 </div>
}
