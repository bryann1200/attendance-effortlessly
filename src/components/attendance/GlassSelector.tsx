import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'

type Choice = { value: string; label: string }

export default function GlassSelector({ choices, value, onChange, label, className = '', statuses = false }: {
  choices: Choice[]; value: string | null; onChange: (value: string) => void
  label: string; className?: string; statuses?: boolean
}) {
  const gesture = useRef<{ id: number; x: number; y: number; dragging: boolean } | null>(null)
  const suppressClick = useRef(false)
  const [position, setPosition] = useState<number | null>(null)
  const selected = choices.findIndex(choice => choice.value === value)
  const indexAt = (event: PointerEvent<HTMLDivElement>) => {
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
    const first = buttons[0]?.getBoundingClientRect()
    const last = buttons[buttons.length - 1]?.getBoundingClientRect()
    if (!first || !last || last.right <= first.left) return Math.max(0, selected)
    const step = (last.right - first.left) / choices.length
    return Math.max(0, Math.min(choices.length - 1, (event.clientX - first.left) / step - .5))
  }
  const clear = (event: PointerEvent<HTMLDivElement>) => {
    gesture.current = null
    setPosition(null)
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }
  const style = { '--glass-count': choices.length, '--glass-position': position ?? Math.max(0, selected) } as CSSProperties
  return <div className={`seg glass-selector ${className}`} role="group" aria-label={label}
    style={style} data-dragging={position !== null} data-has-selection={position !== null || selected >= 0}
    onClickCapture={event => { if (suppressClick.current && event.detail !== 0) { suppressClick.current = false; event.preventDefault(); event.stopPropagation() } }}
    onClick={event => event.stopPropagation()}
    onPointerDown={event => {
      if (event.button !== 0) return
      suppressClick.current = false
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false }
    }}
    onPointerMove={event => {
      const active = gesture.current
      if (!active || active.id !== event.pointerId) return
      const dx = Math.abs(event.clientX - active.x), dy = Math.abs(event.clientY - active.y)
      if (!active.dragging && dy > 6 && dy > dx) { clear(event); return }
      if (!active.dragging && dx > 6 && dx > dy) {
        active.dragging = true
        event.currentTarget.setPointerCapture?.(event.pointerId)
      }
      if (active.dragging) { event.preventDefault(); setPosition(indexAt(event)) }
    }}
    onPointerUp={event => {
      const active = gesture.current
      if (!active || active.id !== event.pointerId) return
      if (active.dragging) {
        suppressClick.current = true
        const choice = choices[Math.round(indexAt(event))]
        if (choice) onChange(choice.value)
      }
      clear(event)
    }}
    onPointerCancel={clear} onLostPointerCapture={() => { gesture.current = null; setPosition(null) }}>
    <span className="glass-selector-thumb" aria-hidden="true" />
    {choices.map(choice => <button type="button" key={choice.value} aria-pressed={value === choice.value}
      data-status={statuses ? choice.value : undefined} className={value === choice.value ? 'sel' : ''}
      onClick={() => onChange(choice.value)}>{choice.label}</button>)}
  </div>
}