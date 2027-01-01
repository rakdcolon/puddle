import { getTodayNY } from '@/lib/utils/dates'
import { firstMissingDate } from './coverage'
import archive from './content/archive.json'
import opener from './content/opener.json'
import november from './content/november.json'
import earlyDecember from './content/early-december.json'
import midDecember from './content/mid-december.json'
import lateDecember from './content/late-december.json'
import january2027 from './content/2027-01.json'

interface Edition {
  date: string
  title: string
  genre: string
  difficulty: number
  prompt: string[]
  inputLabel: string
  choices?: string[]
  board?: { kind: string; items: string[] }
  placeholder?: string
  hints: string[]
  answer: string
  answerDisplay?: string
  aliases: string[]
  solution: string[]
  source: { label: string; url: string } | null
}

const editions: Edition[] = [...archive, ...opener, ...november, ...earlyDecember, ...midDecember, ...lateDecember, ...january2027]
editions.sort((left, right) => right.date.localeCompare(left.date))
const byDate = new Map(editions.map(edition => [edition.date, edition]))
const index = editions.map(({ date, title, genre, difficulty }) => ({ date, title, genre, difficulty }))

export function getCalendar() {
  const today = getTodayNY()
  return { today, editions: index.filter(edition => edition.date <= today) }
}

// Expose the first uncovered day without publishing future titles, clues or solutions.
export function coverage(today: string) {
  return firstMissingDate(today, byDate)
}

export function getPublishedEdition(date: string) {
  return date <= getTodayNY() ? byDate.get(date) : undefined
}

export function latestEdition(today: string = getTodayNY()) {
  return editions.find(edition => edition.date <= today)
}

export function publicEdition(edition: Edition) {
  const { date, title, genre, difficulty, prompt, inputLabel, placeholder, choices, hints, board } = edition
  return { date, title, genre, difficulty, prompt, inputLabel, placeholder, choices, hints, board: board && { kind: board.kind, items: board.items }, serverChecked: true }
}

export function editionSolution(edition: Edition) {
  const { answer, answerDisplay = answer, solution, source } = edition
  return { answer, answerDisplay, solution, source }
}

function normalize(value: string) {
  return value.normalize('NFKC').trim().toLowerCase()
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/[−–—]/g, '-').replace(/⁄/g, '/').replace(/\s+/g, ' ')
}

// Match decimals, fractions and percentages exactly. Keep codes with leading zeroes literal.
function rational(value: string): [bigint, bigint] | null {
  const grouped = /^[+-]?\d{1,3}(,\d{3})+(\.\d+)?%?$/.test(value)
  const text = grouped ? value.replaceAll(',', '') : value
  const fraction = /^([+-]?(?:0|[1-9]\d*))\s*\/\s*([1-9]\d*)$/.exec(text)
  if (fraction) return [BigInt(fraction[1]), BigInt(fraction[2])]

  const number = /^([+-]?)((?:0|[1-9]\d*)?)(?:\.(\d+))?(%)?$/.exec(text)
  if (!number || !(number[2] || number[3])) return null
  const decimals = number[3] || ''
  const numerator = BigInt(number[1] + (number[2] || '0') + decimals)
  const denominator = BigInt(10) ** BigInt(decimals.length) * BigInt(number[4] ? 100 : 1)
  return [numerator, denominator]
}

export function matchesAnswer(guess: string, edition: Edition) {
  const value = normalize(guess)
  const answers = [edition.answer, ...edition.aliases].map(normalize)
  if (answers.includes(value)) return true
  if (edition.choices?.length) return false
  const actual = rational(value)
  if (!actual) return false
  return answers.some(answer => {
    const target = rational(answer)
    return target && actual[0] * target[1] === target[0] * actual[1]
  })
}
