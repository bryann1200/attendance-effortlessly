import { LoadState } from './Presentation'
import { useState } from 'react'
import { db, ok, useAsync, Member, Cycle, Slot, Att, ID, MONTHS, DAYS, STATUSES, datesOf, fmt, downloadCsv } from './lib'
import Picker from './Picker'
import GlassSelector from './GlassSelector'

export default function Duty({ members }: { members: Member[] }) {
  const [view, setView] = useState<'list' | 'new' | 'cycle'>('list')
  const [cycle, setCycle] = useState<Cycle | null>(null)
  if (view === 'new') return <NewCycle members={members} done={() => setView('list')} />
  if (view === 'cycle' && cycle) return <CycleView cycle={cycle} members={members} back={() => setView('list')} />
  return <CycleList open={(c) => { setCycle(c); setView('cycle') }} add={() => setView('new')} />
}

function CycleList({ open, add }: { open: (c: Cycle) => void; add: () => void }) {
  const { data, loading, error, reload } = useAsync(async () => {
    const cycles = ok(await db.from('duty_cycles').select('*').order('year', { ascending: false }).order('month', { ascending: false })) as Cycle[]
    const slots = ok(await db.from('duty_slots').select('id,cycle_id')) as Slot[]
    return cycles.map((c) => ({ ...c, n: slots.filter((s) => s.cycle_id === c.id).length }))
  })
  async function del(c: Cycle) {
    if (!confirm(`Delete ${c.label}? This cannot be undone.`)) return
    ok(await db.from('duty_cycles').delete().eq('id', c.id)); reload()
  }
  return (
    <div>
      <div className="bar"><h2>Late Coming Duty</h2><button className="b red" onClick={add}>＋ New cycle</button></div>
      {(loading || error) && <LoadState loading={loading} error={error} retry={reload} />}
      {data?.length === 0 && <div className="card muted">No duty cycles yet. Create one for a month (e.g. May Thursdays).</div>}
      {data?.map((c) => (
        <div key={String(c.id)} className="card row" role="button" tabIndex={0} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(c) } }} onClick={() => open(c)}>
          <div><b>{c.label}</b><br /><small>{c.day_of_week}s · {c.n} duty days</small></div>
          <button className="b grey" onClick={(e) => { e.stopPropagation(); del(c) }}>Delete</button>
        </div>
      ))}
    </div>
  )
}

function NewCycle({ members, done }: { members: Member[]; done: () => void }) {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [day, setDay] = useState('Thursday')
  const [picked, setPicked] = useState<ID[]>([])
  const [overseer, setOverseer] = useState<ID | null>(null)
  const [busy, setBusy] = useState(false)
  const dates = datesOf(year, month, day)
  const toggle = (id: ID) => setPicked((p) => { if (p.includes(id)) { if (overseer === id) setOverseer(null); return p.filter((x) => x !== id) } return p.length >= 4 ? p : [...p, id] })
  async function save() {
    setBusy(true)
    try {
      const c = ok(await db.from('duty_cycles').insert({ label: `${MONTHS[month - 1]} ${year} ${day}s`, month, year, day_of_week: day }).select().single()) as Cycle
      ok(await db.from('duty_slots').insert(dates.map((d) => ({ cycle_id: c.id, duty_date: d, member_ids: picked, overseer_id: overseer }))))
      done()
    } catch (e: any) { alert(e.message) }
    setBusy(false)
  }
  return (
    <div>
      <div className="bar"><button className="b grey" onClick={done}>← Back</button><h2>New duty cycle</h2></div>
      <div className="card">
        <h2>Step 1 — Pick month and day</h2>
        <select aria-label="Month" value={month} onChange={(e) => setMonth(+e.target.value)}>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
        <select aria-label="Year" value={year} onChange={(e) => setYear(+e.target.value)}>{[year - 1, year, year + 1].map((y) => <option key={y}>{y}</option>)}</select>
        <select aria-label="Weekday" value={day} onChange={(e) => setDay(e.target.value)}>{DAYS.map((d) => <option key={d}>{d}</option>)}</select>
        <p className="muted">{dates.length} {day}s in {MONTHS[month - 1]}: {dates.map((d) => fmt(d).split(',')[0]).join(', ')}</p>
      </div>
      <div className="card">
        <h2>Step 2 — Assign councillors ({picked.length}/4)</h2>
        <Picker members={members} selected={picked} onToggle={toggle} max={4} />
        {picked.length > 0 && <><p className="muted">Who is overseeing?</p><GlassSelector label="Who is overseeing?" value={overseer === null ? null : String(overseer)} choices={picked.map(id => ({ value: String(id), label: `${overseer === id ? '★ ' : ''}${members.find(m => m.id === id)?.name.split(' ')[0] ?? ''}` }))} onChange={value => { const id = picked.find(id => String(id) === value); if (id !== undefined) setOverseer(overseer === id ? null : id) }} /></>}
      </div>
      <button className="b red" disabled={busy || !picked.length} onClick={save}>{busy ? 'Saving…' : 'Create cycle'}</button>
    </div>
  )
}

function CycleView({ cycle, members, back }: { cycle: Cycle; members: Member[]; back: () => void }) {
  const { data, loading, error, reload } = useAsync(async () => {
    const slots = (ok(await db.from('duty_slots').select('*').eq('cycle_id', cycle.id)) as Slot[]).sort((a, b) => a.duty_date.localeCompare(b.duty_date))
    const att = slots.length ? (ok(await db.from('duty_attendance').select('*').in('slot_id', slots.map((s) => s.id))) as Att[]) : []
    return { slots, att }
  })
  const [editing, setEditing] = useState<Slot | null>(null)
  const find = (s: Slot, m: ID) => data!.att.find((a) => a.slot_id === s.id && a.member_id === m)
  const who = (id: ID) => members.find((m) => m.id === id)
  function exportCsv() {
    const rows: (string | number)[][] = [['Date', 'Name', 'Class', 'Sec', 'Department', 'Overseer', 'Status', 'Remark']]
    data!.slots.forEach((s) => s.member_ids.forEach((id) => { const m = who(id); if (m) rows.push([fmt(s.duty_date), m.name, m.class, `Sec ${m.sec}`, m.dept, s.overseer_id === id ? 'Yes' : 'No', find(s, id)?.status || 'absent', find(s, id)?.remark || '']) }))
    downloadCsv(cycle.label.replace(/ /g, '_') + '.csv', rows)
  }
  if (loading || !data) return <LoadState loading={loading} error={error} />
  if (editing) return <Mark slot={editing} members={members} att={data.att} done={() => { setEditing(null); reload() }} />
  return (
    <div>
      <div className="bar"><button className="b grey" onClick={back}>← Back</button><h2>{cycle.label}</h2><button className="b grey" onClick={exportCsv}>Export CSV</button></div>
      {data.slots.map((s) => (
        <div key={String(s.id)} className="card">
          <div className="bar"><b>{fmt(s.duty_date)}</b><button className="b" onClick={() => setEditing(s)}>Mark attendance</button></div>
          {!s.member_ids.length && <p className="muted">No members assigned</p>}
          {s.member_ids.map((id) => { const a = find(s, id); return (
            <div key={String(id)} className="row"><span>{who(id)?.name}{s.overseer_id === id ? ' ★' : ''}{a?.remark ? ` 💬 ${a.remark}` : ''}</span><span className={'tag ' + (a?.status || 'absent')}>{a?.status || 'absent'}</span></div>
          ) })}
        </div>
      ))}
    </div>
  )
}

function Mark({ slot, members, att, done }: { slot: Slot; members: Member[]; att: Att[]; done: () => void }) {
  const init = (m: ID) => att.find((a) => a.slot_id === slot.id && a.member_id === m)
  const [st, setSt] = useState<Record<string, string>>(Object.fromEntries(slot.member_ids.map((m) => [String(m), init(m)?.status || 'absent'])))
  const [rm, setRm] = useState<Record<string, string>>(Object.fromEntries(slot.member_ids.map((m) => [String(m), init(m)?.remark || ''])))
  const [busy, setBusy] = useState(false)
  async function save() {
    setBusy(true)
    try {
      ok(await db.from('duty_attendance').upsert(slot.member_ids.map((m) => ({ slot_id: slot.id, member_id: m, status: st[String(m)], remark: rm[String(m)] })), { onConflict: 'slot_id,member_id' }))
      done()
    } catch (e: any) { alert(e.message) }
    setBusy(false)
  }
  return (
    <div>
      <div className="bar"><button className="b grey" onClick={done}>← Back</button><h2>Mark attendance · {fmt(slot.duty_date)}</h2></div>
      {slot.member_ids.map((id) => { const k = String(id); return (
        <div key={k} className="card">
          <b>{members.find((m) => m.id === id)?.name}{slot.overseer_id === id ? ' ★ Overseer' : ''}</b>
          <GlassSelector label="Attendance status" statuses choices={STATUSES.map(s => ({ value: s, label: s }))} value={st[k] ?? null} onChange={s => setSt(p => ({ ...p, [k]: s }))} />
          <input aria-label="Remarks (optional)" placeholder="Remarks (optional)" value={rm[k]} onChange={(e) => setRm({ ...rm, [k]: e.target.value })} />
        </div>
      ) })}
      <button className="b" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save attendance'}</button>
    </div>
  )
}
