import { fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Duty from '@/components/attendance/Duty'
import Events from '@/components/attendance/Events'
import Members from '@/components/attendance/Members'

const { writes, tables } = vi.hoisted(() => ({ writes: [] as {table:string; rows:unknown}[], tables: {} as Record<string, unknown[]> }))
vi.mock('@/components/attendance/lib', async (original) => {
 const real = await original<typeof import('@/components/attendance/lib')>()
 return { ...real, connected:true, db:{from(table:string) {
  let result:unknown = tables[table] ?? []
  const builder = {
   select(){return builder}, order(){return builder}, eq(){return builder}, in(){return builder},
   upsert(rows:unknown){writes.push({table,rows});return builder},
   insert(rows:unknown){writes.push({table,rows});return builder},
   delete(){return builder}, update(){return builder},
   single(){result = (result as unknown[])[0];return builder},
   then(resolve:(value:unknown)=>unknown){return Promise.resolve({data:result,error:null}).then(resolve)},
  }
  return builder
 }}}
})
const members = [
 {id:1,name:'Test Alex',class:'2A',sec:2,dept:'School Spirit',exco:true},
 {id:2,name:'Test Bailey',class:'2B',sec:2,dept:'Council Spirit',exco:false},
 {id:3,name:'Test Casey',class:'3A',sec:3,dept:'Student Well-Being',exco:false},
 {id:4,name:'Test Devon',class:'3B',sec:3,dept:'School Spirit',exco:false},
]
beforeEach(()=>{
 writes.length=0
 tables['duty_cycles']=[{id:10,label:'May 2026 Thursdays',month:5,year:2026,day_of_week:'Thursday'}]
 tables['duty_slots']=[{id:20,cycle_id:10,duty_date:'2026-05-07',member_ids:[1,2,3,4],overseer_id:1}]
 tables['duty_attendance']=[]
 tables['sessions']=[{id:30,title:'Council meeting',date:'2026-05-08',event_type:'meeting'}]
 tables['session_attendance']=[]
})
describe('Preserved attendance interactions',()=>{
 it('marks all four councillors and saves the original duty upsert payload',async()=>{
  render(<Duty members={members}/> )
  fireEvent.click(await screen.findByRole('button',{name:/May 2026 Thursdays/}))
  fireEvent.click(await screen.findByRole('button',{name:'Mark attendance'}))
  const groups = await screen.findAllByRole('group',{name:'Attendance status'})
  expect(groups).toHaveLength(4)
  for(const group of groups) fireEvent.click(within(group).getByRole('button',{name:'present'}))
  fireEvent.change(screen.getAllByLabelText('Remarks (optional)')[0]!,{target:{value:'Checked in'}})
  fireEvent.click(screen.getByRole('button',{name:'Save attendance'}))
  await waitFor(()=>expect(writes).toEqual([{table:'duty_attendance',rows:members.map(m=>({slot_id:20,member_id:m.id,status:'present',remark:m.id===1?'Checked in':''}))}]))
 })
 it('selects all shown session members and preserves individual status choices',async()=>{
  render(<Events members={members}/> )
  fireEvent.click(await screen.findByRole('button',{name:/Council meeting/}))
  fireEvent.click(await screen.findByRole('button',{name:'Select all shown (4)'}))
  const checkboxes = screen.getAllByRole('checkbox')
  expect(checkboxes).toHaveLength(4)
  fireEvent.click(within(checkboxes[0]!).getByRole('button',{name:'late'}))
  fireEvent.click(screen.getByRole('button',{name:'Save attendance (4)'}))
  await waitFor(()=>expect(writes).toEqual([{table:'session_attendance',rows:members.map(m=>({session_id:30,member_id:m.id,status:m.id===1?'late':'present'}))}]))
 })
 it('opens councillor history with original rates and department control',async()=>{
  tables['duty_attendance']=[{slot_id:20,member_id:1,status:'late'}]
  tables['session_attendance']=[{session_id:30,member_id:1,status:'late'}]
  render(<Members members={members} reload={vi.fn()}/> )
  fireEvent.click(await screen.findByRole('button',{name:/Test Alex/}))
  expect(screen.getByRole('heading',{name:'Late Coming Duty history'})).toBeVisible()
  expect(screen.getByText('100%',{exact:true})).toBeVisible()
  expect(screen.getByText('0%',{exact:true})).toBeVisible()
  expect(screen.getByLabelText('Department')).toHaveValue('School Spirit')
 })
})
