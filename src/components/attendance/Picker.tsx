import { useState } from 'react'
import { ID, Member } from './lib'

export default function Picker({ members, selected, onToggle, max }: { members: Member[]; selected: ID[]; onToggle: (id: ID) => void; max?: number }) {
  const [q, setQ] = useState('')
  const list = members.filter((m) => !q || (m.name + m.class).toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <input aria-label="Councillor search" placeholder="Search councillors…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="list">
        {list.map((m) => {
          const on = selected.includes(m.id), full = !on && max !== undefined && selected.length >= max
          return (
            <div key={String(m.id)} role="checkbox" aria-checked={on} aria-disabled={full} tabIndex={full ? -1 : 0} onKeyDown={(e) => { if (!full && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onToggle(m.id) } }} className={'row picker-member' + (on ? ' on' : '') + (full ? ' dim' : '')} onClick={() => !full && onToggle(m.id)}>
              <b>{on ? '✓ ' : ''}{m.name}{m.exco ? ' ★' : ''}</b><small>{m.class} · {m.dept}</small>
            </div>
          )
        })}
        {!list.length && <div className="row muted">No members found</div>}
      </div>
    </div>
  )
}
