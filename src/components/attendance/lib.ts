import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { useCallback, useEffect, useState } from 'react'

export const supabaseUrl = import.meta.env['VITE_SUPABASE_URL'] || 'https://zvolgtrwquxfwfkygnfp.supabase.co'
export const connected = Boolean(import.meta.env['VITE_SUPABASE_ANON_KEY'] && import.meta.env['VITE_SUPABASE_ANON_KEY'] !== 'paste-your-anon-public-key-here')
// Keep the original provider; without a public key, fail explicitly instead of creating fake records.
export const db: SupabaseClient = connected
  ? createClient(supabaseUrl, import.meta.env['VITE_SUPABASE_ANON_KEY'])
  : new Proxy({} as SupabaseClient, { get() { throw new Error('The Supabase public key is not configured. Your existing data has not been changed.') } })
export type ID = string | number
export type Member = { id: ID; name: string; class: string; sec: number; dept: string; exco: boolean }
export type Cycle = { id: ID; label: string; month: number; year: number; day_of_week: string }
export type Slot = { id: ID; cycle_id: ID; duty_date: string; member_ids: ID[]; overseer_id: ID | null }
export type Session = { id: ID; title: string; date: string; event_type: string; notes?: string }
export type Att = { member_id: ID; status: string; remark?: string; slot_id?: ID; session_id?: ID }

export const STATUSES = ['present', 'late', 'absent', 'mc']
export const EVENT_TYPES = [
  { id: 'late_coming', label: 'Late Coming Duty' }, { id: 'meeting', label: 'SC Meeting' }, { id: 'event', label: 'SC Event' },
  { id: 'training', label: 'Training/Workshop' }, { id: 'other', label: 'Other' },
]
export const DEPTS = ['School Spirit', 'Council Spirit', 'Student Well-Being']
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function ok<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message)
  return r.data
}
export function useAsync<T>(fn: () => Promise<T>, deps: any[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const reload = useCallback(() => {
    setLoading(true)
    setError('')
    fn().then(setData).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, deps)
  useEffect(reload, [reload])
  return { data, loading, error, reload }
}
export const today = () => new Date().toLocaleDateString('en-CA')
export function fmt(d?: string) {
  if (!d) return ''
  const [y, m, x] = d.split('-').map(Number)
  return new Date(y ?? 2000, (m ?? 1) - 1, x ?? 1).toLocaleDateString('en-SG', { day: '2-digit', month: 'short', year: 'numeric', weekday: 'short' })
}
export function datesOf(year: number, month: number, day: string) {
  const out: string[] = [], want = DAYS.indexOf(day) + 1, d = new Date(year, month - 1, 1)
  while (d.getMonth() === month - 1) {
    if (d.getDay() === want) out.push(`${year}-${String(month).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
    d.setDate(d.getDate() + 1)
  }
  return out
}
// Rate = counted / (total - MC). Duty counts late as attended; events do not (matches the original portal).
export function rate(rows: { status: string }[], lateCounts: boolean) {
  const n = (s: string) => rows.filter((r) => r.status === s).length
  const base = rows.length - n('mc')
  return base > 0 ? Math.round(((n('present') + (lateCounts ? n('late') : 0)) / base) * 100) : null
}
export const tone = (r: number | null) => (r == null ? 'grey' : r >= 90 ? 'green' : r >= 75 ? 'orange' : 'red')
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const body = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' }))
  a.download = name
  a.click()
}
