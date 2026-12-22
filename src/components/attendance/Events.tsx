import { LoadState } from './Presentation'
import GlassSelector from './GlassSelector'
import { useState } from 'react'
import { db, ok, useAsync, Member, Session, Att, STATUSES, EVENT_TYPES, DEPTS, today, fmt, downloadCsv } from './lib'

const typeLabel = (id: string) => EVENT_TYPES.find((t) => t.id === id)?.label || id

export default function Events({ members }: { members: Member[] }) {
  const [view, setView] = useState<'list' | 'new' | 'attend'>('list')
  const [session, setSession] = useState<Session | null>(null)
  if (view === 'new') return <NewSession back={() => setView('list')} created={(s) => { setSession(s); setView('attend') }} />
  if (view === 'attend' && session) return <Attend session={session} members={members} done={() => setView('list')} />
  return <List members={members} add={() => setView('new')} open={(s) => { setSession(s); setView('attend') }} />
}

function List({ members, add, open }: { members: Member[]; add: () => void; open: (s: Session) => void }) {
  const { data, loading, error, reload } = useAsync(async () => (ok(await db.from('sessions').select('*')) as Session[]).sort((a, b) => b.date.localeCompare(a.date)))
  async function del(s: Session) {
    if (!confirm(`Delete "${s.title}"? This cannot be undone.`)) return
    ok(await db.from('session_attendance').delete().eq('session_id', s.id)); ok(await db.from('sessions').delete().eq('id', s.id)); reload()
  }
  async function exportCsv(s: Session) {
    const att = ok(await db.from('session_attendance').select('*').eq('session_id', s.id)) as Att[]
    const rows: (string | number)[][] = [[`SESSION: ${s.title}`, `Date: ${fmt(s.date)}`, `Type: ${typeLabel(s.event_type)}`], ['Section', 'Name', 'Class', 'Department', 'Status']]
    att.forEach((a) => { const m = members.find((x) => x.id === a.member_id); if (m) rows.push([`Sec ${m.sec}`, m.name, m.class, m.dept, a.status]) })
    downloadCsv(s.title.replace(/ /g, '_') + '.csv', rows)
  }
  return (
    <div>
      <div className="bar"><h2>SC Sessions</h2><button className="b" onClick={add}>＋ New session</button></div>
      {(loading || error) && <LoadState loading={loading} error={error} retry={reload} />}
      {data?.length === 0 && <div className="card muted">No sessions yet.</div>}
      {data?.map((s) => (
        <div key={String(s.id)} className="card row" role="button" tabIndex={0} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(s) } }} onClick={() => open(s)}>
          <div><b>{s.title}</b><br /><small>{typeLabel(s.event_type)} · {fmt(s.date)}</small></div>
          <span><button className="b grey" onClick={(e) => { e.stopPropagation(); exportCsv(s) }}>CSV</button> <button className="b grey" onClick={(e) => { e.stopPropagation(); del(s) }}>Delete</button></span>
        </div>
      ))}
    </div>
  )
}

function NewSession({ back, created }: { back: () => void; created: (s: Session) => void }) {
  const [f, setF] = useState({ title: '', date: today(), eventType: 'meeting', notes: '' })
  async function save() {
    try {
      const s = ok(await db.from('sessions').insert({ title: f.title || typeLabel(f.eventType), date: f.date, event_type: f.eventType, notes: f.notes }).select().single()) as Session
      created(s)
    } catch (e: any) { alert('Error creating session: ' + e.message) }
  }
  return (
    <div>
      <div className="bar"><button className="b grey" onClick={back}>← Back</button><h2>New session</h2></div>
      <div className="card">
        <select aria-label="Session type" value={f.eventType} onChange={(e) => setF({ ...f, eventType: e.target.value })}>{EVENT_TYPES.filter((t) => t.id !== 'late_coming').map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
        <input aria-label="Session title" placeholder="Title (optional)" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <input aria-label="Session date" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
        <textarea aria-label="Session notes" placeholder="Notes (optional)" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
      </div>
      <button className="b" onClick={save}>Start taking attendance</button>
    </div>
  )
}

function Attend({ session, members, done }: { session: Session; members: Member[]; done: () => void }) {
  const { data, loading, error } = useAsync(async () => ok(await db.from('session_attendance').select('*').eq('session_id', session.id)) as Att[])
  if (!data) return <LoadState loading={loading} error={error} />
  return <Form session={session} members={members} initial={data} done={done} />
}

function Form({ session, members, initial, done }: { session: Session; members: Member[]; initial: Att[]; done: () => void }) {
  const [map, setMap] = useState<Record<string, string>>(Object.fromEntries(initial.map((a) => [String(a.member_id), a.status])))
  const [q, setQ] = useState(''), [sec, setSec] = useState('all'), [dept, setDept] = useState('all'), [busy, setBusy] = useState(false)
  const shown = members.filter((m) => (sec === 'all' || m.sec === +sec) && (dept === 'all' || m.dept === dept) && (!q || (m.name + m.class).toLowerCase().includes(q.toLowerCase())))
  const toggle = (m: Member) => setMap((p) => { const n = { ...p }, k = String(m.id); if (k in n) delete n[k]; else n[k] = 'present'; return n })
  const setAll = (on: boolean) => setMap((p) => { const n = { ...p }; shown.forEach((m) => { const k = String(m.id); if (on) { if (!(k in n)) n[k] = 'present' } else delete n[k] }); return n })
  async function save() {
    setBusy(true)
    try {
      const rows = members.filter((m) => String(m.id) in map).map((m) => ({ session_id: session.id, member_id: m.id, status: map[String(m.id)] }))
      if (rows.length) ok(await db.from('session_attendance').upsert(rows, { onConflict: 'session_id,member_id' }))
      const gone = initial.map((a) => a.member_id).filter((id) => !(String(id) in map))
      if (gone.length) ok(await db.from('session_attendance').delete().eq('session_id', session.id).in('member_id', gone))
      done()
    } catch (e: any) { alert(e.message) }
    setBusy(false)
  }
  return (
    <div>
      <div className="bar"><button className="b grey" onClick={done}>← Back</button><h2>{session.title} · {fmt(session.date)}</h2></div>
      <div className="card">
        <input aria-label="Search name or class" placeholder="Search name or class…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Year level" value={sec} onChange={(e) => setSec(e.target.value)}><option value="all">All Sec</option><option value="2">Sec 2</option><option value="3">Sec 3</option></select>
        <select aria-label="Department" value={dept} onChange={(e) => setDept(e.target.value)}><option value="all">All departments</option>{DEPTS.map((d) => <option key={d}>{d}</option>)}</select>
        <div className="bar"><button className="b grey" onClick={() => setAll(true)}>Select all shown ({shown.length})</button><button className="b grey" onClick={() => setAll(false)}>Clear shown</button></div>
        {shown.map((m) => { const k = String(m.id), on = k in map; return (
          <div key={k} className={'row attendance-member' + (on ? ' on' : '')} role="checkbox" aria-checked={on} tabIndex={0} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(m) } }} onClick={() => toggle(m)}>
            <span className="attendance-member-details"><b>{on ? '✓ ' : ''}{m.name}</b><small>{m.class} · {m.dept}</small></span>
            {on && <GlassSelector label="Attendance status" statuses choices={STATUSES.map(s => ({ value: s, label: s }))} value={map[k] ?? null} onChange={s => setMap(p => ({ ...p, [k]: s }))} />}
          </div>
        ) })}
      </div>
      <button className="b" disabled={busy} onClick={save}>{busy ? 'Saving…' : `Save attendance (${Object.keys(map).length})`}</button>
    </div>
  )
}
