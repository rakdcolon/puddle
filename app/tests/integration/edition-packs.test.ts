import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, vi } from 'vitest'
import { coverage, getCalendar, getPublishedEdition, latestEdition, matchesAnswer } from '@/lib/daily/catalog'
import { GET as list } from '@/app/api/editions/route'
import { GET as detail, POST as submit } from '@/app/api/editions/[date]/route'

const content = join(process.cwd(), 'src/lib/daily/content')
const packs = readdirSync(content).filter(file => /^\d{4}-\d{2}\.json$/.test(file)).sort()
const genres = ['Wordplay', 'Numbers', 'Deduction', 'Logic', 'Sequences', 'Lateral']

test('the daily catalog covers each month in full, from January 2027 without gaps', () => {
  expect(packs[0]).toBe('2027-01.json')
  const day = new Date('2027-01-01T00:00:00Z')
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-31T20:00:00Z'))
  const prior = getCalendar().editions
  const titles = new Set(prior.map(e => e.title.toLowerCase()))
  for (const file of packs) {
    const month = file.slice(0, 7)
    expect(day.toISOString().slice(0, 7)).toBe(month)
    const rows = JSON.parse(readFileSync(join(content, file), 'utf8'))
    expect(Array.isArray(rows)).toBe(true)
    for (const row of rows) {
      const date = day.toISOString().slice(0, 10)
      expect(row.date, file).toBe(date)
      expect(date.slice(0, 7)).toBe(month)
      day.setUTCDate(day.getUTCDate() + 1)
      expect(genres, date).toContain(row.genre)
      expect([1, 2, 3, 4, 5], date).toContain(row.difficulty)
      for (const [field, min] of [['prompt', 1], ['hints', 2], ['solution', 1], ['aliases', 0]] as const) {
        expect(Array.isArray(row[field]), date + ' ' + field).toBe(true)
        expect(row[field].length).toBeGreaterThanOrEqual(min)
      }
      for (const value of [row.title, row.inputLabel, row.answer, ...row.prompt, ...row.hints,
        ...row.solution, ...row.aliases, ...(row.choices ?? [])]) {
        expect(value, date).toBeTypeOf('string')
        expect(value.trim(), date).not.toBe('')
      }
      expect(titles.has(row.title.trim().toLowerCase()), row.title).toBe(false)
      titles.add(row.title.trim().toLowerCase())
      expect(new Set(row.hints).size).toBe(row.hints.length)
      expect(row.answer.length).toBeLessThanOrEqual(300)
      if (row.source !== null) {
        expect(row.source.label.trim()).toBeTruthy()
        expect(new URL(row.source.url).protocol).toBe('https:')
      }
      vi.setSystemTime(new Date(date + 'T12:00:00Z'))
      // Loading JSON from disk is not enough. Check the copy actually served by the app.
      const edition = getPublishedEdition(date)
      expect(edition, date).toEqual(row)
      expect(latestEdition()?.date).toBe(date)
      for (const answer of [row.answer, ...row.aliases]) {
        expect(matchesAnswer(answer, edition!), date).toBe(true)
      }
      if (row.choices) {
        expect(row.choices.length).toBeGreaterThan(1)
        expect(row.choices.filter((choice: string) => matchesAnswer(choice, edition!))).toEqual([row.answer])
      }
    }
    expect(day.getUTCDate(), file).toBe(1)
    expect(day.toISOString().slice(0, 7)).not.toBe(month)
  }
  const end = day.toISOString().slice(0, 10)
  expect(coverage('2026-12-31')).toBe(end)
  expect(getCalendar().editions.length).toBe(prior.length + (day.getTime() - Date.UTC(2027, 0, 1)) / 86400000)
})

test('the new year unlocks in New York without leaking a future clue or answer', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2027-01-01T04:59:59.999Z'))
  const date = '2027-01-01'
  const context = { params: Promise.resolve({ date }) }
  const url = 'https://example.test/api/editions/' + date
  const check = (body: object) => submit(new Request(url, { method: 'POST', body: JSON.stringify(body) }), context)
  const calendar = await list().json()
  expect(calendar.today).toBe('2026-12-31')
  expect(calendar.firstMissingDate >= '2027-02-01').toBe(true)
  expect(calendar.editions[0].date).toBe('2026-12-31')
  expect((await detail(new Request(url), context)).status).toBe(404)
  expect((await check({ reveal: true })).status).toBe(404)
  expect((await check({ guess: '3' })).status).toBe(404)
  vi.setSystemTime(new Date('2027-01-01T05:00:00Z'))
  const first = await (await detail(new Request(url), context)).json()
  expect(first.date).toBe(date)
  for (const key of ['answer', 'solution', 'aliases', 'source', 'answerDisplay']) expect(first).not.toHaveProperty(key)
  expect(await (await check({ guess: '4' })).json()).toEqual({ correct: false })
  expect(await (await check({ guess: '3' })).json()).toMatchObject({ correct: true, solution: expect.any(Array) })
  expect((await list().json()).editions[0].date).toBe(date)
  expect(getPublishedEdition('2027-01-02')).toBeUndefined()
})
