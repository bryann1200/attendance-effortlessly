import { LoadState } from './Presentation'
import { useState } from 'react'
import { db, ok, useAsync, Member, Att, Slot, Session, DEPTS, rate, tone, fmt, downloadCsv } from './lib'

export default function Members({ members, reload }: { members: Member[]; reload: () => void }) {
  const { data, loading, error } = useAsync(async () => {
    const [da, ds, sa, ss] = await Promise.all([db.from('duty_attendance').select('*'), db.from('duty_slots').select('id,duty_date'), db.from('session_attendance').select('*'), db.from('sessions').select('id,title,date')])
    return { da: ok(da) as Att[], ds: ok(ds) as Slot[], sa: ok(sa) as Att[], ss: ok(ss) as Session[] }
  })
  const [q, setQ] = useState(''), [sec, setSec] = useState('all'), [dept, setDept] = useState('all'), [sort, setSort] = useState('name')
  const [open, setOpen] = useState<Member | null>(null)
  if (loading || !data) return <LoadState loading={loading} error={error} />
  const stats = (m: Member) => {
    const duty = data.da.filter((a) => a.member_id === m.id), ev = data.sa.filter((a) => a.member_id === m.id)
    return { duty, ev, dutyRate: rate(duty, true), evRate: rate(ev, false) }
  }
  const rows = members
    .filter((m) => (sec === 'all' || m.sec === +sec) && (dept === 'all' || m.dept === dept) && (!q || (m.name + m.class).toLowerCase().includes(q.toLowerCase())))
    .map((m) => ({ m, s: stats(m) }))
  if (sort === 'duty') rows.sort((a, b) => (a.s.dutyRate ?? 101) - (b.s.dutyRate ?? 101))
  else if (sort === 'event') rows.sort((a, b) => (a.s.evRate ?? 101) - (b.s.evRate ?? 101))
  if (open) return <Detail m={open} s={stats(open)} data={data} back={() => setOpen(null)} saved={(m) => { setOpen(m); reload() }} />
  const exportCsv = () => downloadCsv('Councillor_Attendance.csv', [['Name', 'Class', 'Sec', 'Department', 'EXCO', 'Duty %', 'Event %'], ...rows.map(({ m, s }) => [m.name, m.class, `Sec ${m.sec}`, m.dept, m.exco ? 'Yes' : 'No', s.dutyRate ?? '', s.evRate ?? ''])])
  return (
    <div>
      <div className="bar"><h2>Councillors</h2><button className="b grey" onClick={exportCsv}>Export CSV</button></div>
      <input aria-label="Search name or class" placeholder="Search name or class…" value={q} onChange={(e) => setQ(e.target.value)} />
      <select aria-label="Year level" value={sec} onChange={(e) => setSec(e.target.value)}><option value="all">All Sec</option><option value="2">Sec 2</option><option value="3">Sec 3</option></select>
      <select aria-label="Department" value={dept} onChange={(e) => setDept(e.target.value)}><option value="all">All departments</option>{DEPTS.map((d) => <option key={d}>{d}</option>)}</select>
      <select aria-label="Sort councillors" value={sort} onChange={(e) => setSort(e.target.value)}><option value="name">Sort: name</option><option value="duty">Sort: lowest duty %</option><option value="event">Sort: lowest event %</option></select>
      {rows.map(({ m, s }) => (
        <div key={String(m.id)} className="card row" role="button" tabIndex={0} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOpen(m) } }} onClick={() => setOpen(m)}>
          <div><b>{m.name}{m.exco ? ' ★' : ''}</b><br /><small>{m.class} · {m.dept}</small></div>
          <span><span className={'tag ' + tone(s.dutyRate)}>Duty {s.dutyRate == null ? '—' : s.dutyRate + '%'}</span> <span className={'tag ' + tone(s.evRate)}>Events {s.evRate == null ? '—' : s.evRate + '%'}</span></span>
        </div>
      ))}
    </div>
  )
}

function Detail({ m, s, data, back, saved }: { m: Member; s: any; data: { ds: Slot[]; ss: Session[] }; back: () => void; saved: (m: Member) => void }) {
  const [dept, setDept] = useState(m.dept)
  async function save() {
    try { const u = ok(await db.from('members').update({ dept }).eq('id', m.id).select().single()) as Member; saved(u) }
    catch (e: any) { alert('Failed to update department: ' + e.message) }
  }
  const date = (id: any) => data.ds.find((x) => x.id === id)?.duty_date || ''
  const sess = (id: any) => data.ss.find((x) => x.id === id)
  return (
    <div>
      <div className="bar"><button className="b grey" onClick={back}>← Back</button><h2>{m.name}{m.exco ? ' ★' : ''}</h2></div>
      <div className="card">
        <p className="muted">{m.class} · Sec {m.sec}</p>
        <select aria-label="Department" value={dept} onChange={(e) => setDept(e.target.value)}>{DEPTS.map((d) => <option key={d}>{d}</option>)}</select>
        <button className="b" disabled={dept === m.dept} onClick={save}>Save department</button>
        <p>Duty attendance: <span className={'tag ' + tone(s.dutyRate)}>{s.dutyRate == null ? '—' : s.dutyRate + '%'}</span> · Event attendance: <span className={'tag ' + tone(s.evRate)}>{s.evRate == null ? '—' : s.evRate + '%'}</span></p>
      </div>
      <div className="card"><h2>Late Coming Duty history</h2>
        {!s.duty.length && <p className="muted">No duty records yet</p>}
        {[...s.duty].sort((a: Att, b: Att) => date(b.slot_id).localeCompare(date(a.slot_id))).map((a: Att, i: number) => <div key={i} className="row"><span>{fmt(date(a.slot_id))}{a.remark ? ` 💬 ${a.remark}` : ''}</span><span className={'tag ' + a.status}>{a.status}</span></div>)}
      </div>
      <div className="card"><h2>SC sessions history</h2>
        {!s.ev.length && <p className="muted">No session records yet</p>}
        {[...s.ev].sort((a: Att, b: Att) => (sess(b.session_id)?.date || '').localeCompare(sess(a.session_id)?.date || '')).map((a: Att, i: number) => <div key={i} className="row"><span>{sess(a.session_id)?.title} · {fmt(sess(a.session_id)?.date)}</span><span className={'tag ' + a.status}>{a.status}</span></div>)}
      </div>
    </div>
  )
}
