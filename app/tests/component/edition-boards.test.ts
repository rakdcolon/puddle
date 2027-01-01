// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, test } from 'vitest'
import { within } from '@testing-library/react'
import { latestEdition, publicEdition } from '@/lib/daily/catalog'
import { renderPuzzleBoard } from '../../public/daily/boards.js'

afterEach(() => document.body.replaceChildren())

// Exercise the same public payload as the daily solver, independent of the current date.
function openBoard(day: number) {
  const date = '2027-01-' + String(day).padStart(2, '0')
  const edition = latestEdition(date)
  if (edition?.date !== date) throw new Error('Missing edition ' + date)
  const root = document.createElement('div')
  document.body.replaceChildren(root)
  expect(renderPuzzleBoard(root, publicEdition(edition))).not.toBeNull()
  const view = within(root)
  const button = (name: string | RegExp) => view.getByRole('button', { name })
  const pressed = () => view.queryAllByRole('button', { pressed: true })
  return { root, view, button, pressed, reset: () => button('Reset').click() }
}

test('digit swaps distinguish the two copies of 2 and reset the full sign', () => {
  const { button, pressed, reset } = openBoard(1)
  const digits = () => [1, 2, 3, 4].map(i => button(new RegExp('^Position ' + i)).textContent).join('')
  button('Position 1, 2').click()
  expect(pressed()).toHaveLength(1)
  button('Position 4, 7').click()
  expect(digits()).toBe('7022')
  reset()
  expect(digits()).toBe('2027')
  expect(pressed()).toHaveLength(0)
})

test('swapping seats updates both sides of the table and reset clears a pending selection', () => {
  const { button, pressed, reset } = openBoard(3)
  button(/^Liv,/).click()
  button(/^Kit,/).click()
  expect(button(/^Liv,/)).toHaveAccessibleName(/facing Uma/)
  expect(button(/^Uma,/)).toHaveAccessibleName(/facing Liv/)
  button(/^Nia,/).click()
  reset()
  expect(pressed()).toHaveLength(0)
  expect(button(/^Liv,/)).toHaveAccessibleName(/facing Eli/)
})

test('the cups cap placement at two pearls and count the four groups independently', () => {
  const { button, view, pressed, reset } = openBoard(9)
  button(/^Cup B,/).click()
  button(/^Cup C,/).click()
  expect(view.getByText('ABC · 2 pearls')).toBeVisible()
  button(/^Cup E,/).click()
  expect(pressed()).toHaveLength(2)
  expect(button(/^Cup E,/)).toHaveAttribute('aria-pressed', 'false')
  button(/^Cup C,/).click()
  button(/^Cup E,/).click()
  expect(view.getAllByText(/· 1 pearl$/)).toHaveLength(4)
  reset()
  expect(view.getAllByText(/· 0 pearls$/)).toHaveLength(4)
  expect(pressed()).toHaveLength(0)
})

test('the clock wraps at midnight in both directions and reopens at noon', () => {
  const { button, view } = openBoard(20)
  const hour = button('+1 h')
  for (let i = 0; i < 12; i++) hour.click()
  expect(view.getByRole('status')).toHaveTextContent('00:00 · 24 bars')
  button('−1 min').click()
  expect(view.getByRole('status')).toHaveTextContent('23:59 · 21 bars')
  button('+1 min').click()
  expect(view.getByRole('img')).toHaveAccessibleName('00:00')
  expect(openBoard(20).view.getByRole('status')).toHaveTextContent('12:00 · 19 bars')
})

test('a roof replaces both row and column conflicts before counting nests', () => {
  const { button, view, pressed, reset } = openBoard(23)
  button('Row 1, column 1, 9 nests').click()
  button('Row 3, column 2, 8 nests').click()
  button('Row 1, column 2, 8 nests').click()
  expect(view.getByRole('status')).toHaveTextContent('1 roof · 8 nests')
  button('Row 2, column 1, 8 nests').click()
  button('Row 3, column 4, 6 nests').click()
  button('Row 4, column 3, 9 nests').click()
  expect(view.getByRole('status')).toHaveTextContent('4 roofs · 31 nests')
  reset()
  expect(pressed()).toHaveLength(0)
  expect(view.getByRole('status')).toHaveTextContent('0 roofs · 0 nests')
})

test('flipping individual panels counts only matches in the same position', () => {
  const { button, view, pressed, reset } = openBoard(26)
  button('Panel 2, I').click()
  button('Panel 5, O').click()
  expect(view.getByRole('status')).toHaveTextContent('PLANE')
  expect(view.getByText('PIANO · 3')).toBeVisible()
  for (const word of ['PITCH', 'BEATS', 'BLUES']) expect(view.getByText(word + ' · 1')).toBeVisible()
  reset()
  expect(view.getByRole('status')).toHaveTextContent('PIANO')
  expect(pressed()).toHaveLength(0)
})

test('the word square caps the rows at four and closes gaps when a word is removed', () => {
  const { button, root, pressed, reset } = openBoard(30)
  const grid = () => root.querySelector('.pb-letters')?.textContent
  for (const word of ['GATE', 'OBEY', 'ELSE', 'SETS']) button(word).click()
  button('TEST').click()
  expect(grid()).toBe('GATEOBEYELSESETS')
  expect(button('TEST')).toHaveAttribute('aria-disabled', 'true')
  button('OBEY').click()
  expect(grid()).toBe('GATEELSESETS')
  expect(button('TEST')).toHaveAttribute('aria-disabled', 'false')
  reset()
  expect(grid()).toBe('')
  expect(pressed()).toHaveLength(0)
})

test('the plaza blocks jumps and repeat visits, supports undo and accepts a 23-tile walk', () => {
  const { button, view, pressed, reset } = openBoard(31)
  const tiles = view.getAllByRole('button').slice(0, 25)
  expect(button('Fountain')).toBeDisabled()
  tiles[6].click()
  expect(pressed()).toHaveLength(1)
  tiles[1].click()
  tiles[0].click()
  expect(view.getByRole('status')).toHaveTextContent('Already visited')
  button('Undo').click()
  expect(pressed()).toHaveLength(1)

  const offset: Record<string, number> = { R: 1, L: -1, U: -5, D: 5 }
  let pos = 0
  for (const step of 'RRRRDDDLUULLLDRDLDRRRR') {
    pos += offset[step]
    tiles[pos].click()
  }
  expect(view.getByRole('status')).toHaveTextContent('Finished · 23 tiles')
  expect(pressed()).toHaveLength(23)
  tiles[pos].click()
  expect(view.getByRole('status')).toHaveTextContent(/^22 tiles$/)
  reset()
  expect(pressed()).toEqual([button(/^Start,/)])
})
