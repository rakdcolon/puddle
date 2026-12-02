import { expect, test, vi } from 'vitest'
import { GET as list } from '@/app/api/editions/route'
import { GET as detail, POST as check } from '@/app/api/editions/[date]/route'
import { latestEdition } from '@/lib/daily/catalog'

const request = new Request('https://example.test/api/editions')
const context = (date: string) => ({ params: Promise.resolve({ date }) })
const submit = (date: string, body: unknown) => check(new Request(request.url, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
}), context(date))

test('the calendar, home, and answer endpoint release editions at New York midnight', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-02T04:59:59Z'))
  const hidden = '2026-12-02'
  const calendar = await list().json()
  expect(calendar.today).toBe('2026-12-01')
  expect(calendar.editions[0].date).toBe(calendar.today)
  expect(Object.keys(calendar.editions[0]).sort()).toEqual(['date', 'difficulty', 'genre', 'title'])
  expect(latestEdition()?.date).toBe(calendar.today)
  expect((await detail(request, context(hidden))).status).toBe(404)
  expect((await submit(hidden, { reveal: true })).status).toBe(404)
  vi.setSystemTime(new Date('2026-12-02T05:00:00Z'))
  expect(latestEdition()?.date).toBe(hidden)
  const edition = await (await detail(request, context(hidden))).json()
  expect(edition).toMatchObject({ title: 'Outside in', serverChecked: true })
  for (const key of ['answer', 'aliases', 'answerDisplay', 'solution', 'source']) {
    expect(edition).not.toHaveProperty(key)
  }
})

test('only an accepted answer or a reveal returns the worked solution', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2027-01-01T05:00:00Z'))
  const date = '2026-11-21'
  const wrong = await submit(date, { guess: 'A' })
  expect(await wrong.json()).toEqual({ correct: false })
  const right = await (await submit(date, { guess: '  ISLAND   D  ' })).json()
  const revealed = await (await submit(date, { reveal: true })).json()
  expect(right).toMatchObject({ correct: true, answer: 'D', answerDisplay: 'D', solution: expect.any(Array) })
  expect(revealed).toEqual({ ...right, correct: false })
  expect(right).not.toHaveProperty('aliases')
  expect(await (await submit('2026-12-28', { guess: '8 / 18' })).json()).toMatchObject({ correct: true })
  expect(await (await submit('2026-11-28', { guess: '500%' })).json()).toMatchObject({ correct: true })
  expect(await (await submit('2026-11-28', { guess: '05' })).json()).toEqual({ correct: false })
  expect(await (await submit('2026-05-31', { guess: '196/2' })).json()).toEqual({ correct: false })
  expect(latestEdition()?.date).toBe('2026-12-31')
})

test('request shape and size are bounded', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-02T17:00:00Z'))
  const date = '2026-11-21'
  for (const body of [null, [], 123, {}, { guess: 1 }, { guess: '' }, { guess: 'a'.repeat(301) },
    { reveal: false }, { reveal: true, guess: 'wrong' }]) {
    expect((await submit(date, body)).status).toBe(400)
  }
  expect((await submit(date, { guess: 'é'.repeat(2500) })).status).toBe(413)
  expect((await submit('not-a-date', { reveal: true })).status).toBe(404)
})
