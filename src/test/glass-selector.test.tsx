import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import GlassSelector from '@/components/attendance/GlassSelector'

const choices = ['present', 'late', 'absent', 'mc'].map(value => ({ value, label: value }))
function mount() {
  // jsdom has no layout or PointerEvent; supply the geometry a real browser gives.
  class TestPointerEvent extends MouseEvent { pointerId: number; constructor(type: string, init: PointerEventInit) { super(type, init); this.pointerId = init.pointerId ?? 1 } }
  vi.stubGlobal('PointerEvent', TestPointerEvent)
  const changed = vi.fn()
  function Example() {
    const [value, setValue] = useState('present')
    return <GlassSelector label="Attendance status" choices={choices} value={value} onChange={value => { changed(value); setValue(value) }} />
  }
  render(<Example />)
  const group = screen.getByRole('group', { name: 'Attendance status' })
  within(group).getAllByRole('button').forEach((button, index) => {
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({ left: index * 80, right: (index + 1) * 80, top: 0, bottom: 44, width: 80, height: 44, x: index * 80, y: 0, toJSON() {} })
  })
  return { group, changed }
}
describe('Draggable glass selectors', () => {
  it('previews a drag and commits only the released choice', () => {
    const { group, changed } = mount()
    fireEvent.pointerDown(within(group).getByRole('button', { name: 'present' }), { pointerId: 1, button: 0, clientX: 40, clientY: 20 })
    fireEvent.pointerMove(group, { pointerId: 1, clientX: 280, clientY: 20 })
    expect(group).toHaveAttribute('data-dragging', 'true')
    expect(changed).not.toHaveBeenCalled()
    fireEvent.pointerUp(group, { pointerId: 1, clientX: 280, clientY: 20 })
    expect(changed).toHaveBeenCalledExactlyOnceWith('mc')
    expect(within(group).getByRole('button', { name: 'mc' })).toHaveAttribute('aria-pressed', 'true')
  })
  it('leaves the choice unchanged on cancellation and vertical scrolling', () => {
    const { group, changed } = mount()
    fireEvent.pointerDown(group, { pointerId: 1, button: 0, clientX: 40, clientY: 20 })
    fireEvent.pointerMove(group, { pointerId: 1, clientX: 200, clientY: 20 })
    fireEvent.pointerCancel(group, { pointerId: 1 })
    fireEvent.pointerDown(group, { pointerId: 2, button: 0, clientX: 40, clientY: 20 })
    fireEvent.pointerMove(group, { pointerId: 2, clientX: 42, clientY: 90 })
    fireEvent.pointerUp(group, { pointerId: 2, clientX: 280, clientY: 90 })
    expect(changed).not.toHaveBeenCalled()
    expect(group).toHaveAttribute('data-dragging', 'false')
  })
  it('keeps ordinary button activation working', () => {
    const { group, changed } = mount()
    fireEvent.click(within(group).getByRole('button', { name: 'late' }))
    expect(changed).toHaveBeenCalledExactlyOnceWith('late')
  })
})