import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { NextRequest } from 'next/server'
import { getCalendar, latestEdition, publicEdition } from '@/lib/daily/catalog'
import { calendarEdition } from '@/lib/puzzles/numbering.mjs'

export const dynamic = 'force-dynamic'

const shellPath = join(process.cwd(), 'src/lib/daily/shell.html')
const formatDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone: 'UTC' })

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

export async function GET(request: NextRequest) {
  // The embedded Discord client still uses its existing sign-in and solve flow.
  if (request.nextUrl.searchParams.has('frame_id') || request.cookies.has('puddle.activity')) {
    return new Response(null, {
      status: 307,
      headers: { Location: '/classic' + request.nextUrl.search, 'Cache-Control': 'private, no-store' },
    })
  }

  const calendar = getCalendar()
  const edition = latestEdition(calendar.today)
  const shell = await readFile(shellPath, 'utf8')
  const values: Record<string, string> = {
    title: escapeHtml(edition?.title ?? 'Daily puzzle'),
    description: escapeHtml(edition?.prompt[0] ?? 'Explore the Puddle puzzle archive.'),
    edition: '<h1 class="puzzle-title">Puzzle archive</h1>',
    snapshot: JSON.stringify({ calendar, edition: edition && publicEdition(edition) }).replaceAll('<', '\\u003c'),
  }
  if (edition) {
    const date = formatDate.format(new Date(edition.date + 'T12:00:00Z'))
    const level = ['', 'Easy', 'Gentle', 'Medium', 'Tricky', 'Hard'][edition.difficulty] ?? ''
    const paragraphs = edition.prompt.map((line, i, lines) => {
      const question = i > 0 && i === lines.length - 1
      return (question ? '<p class="question-last">' : '<p>') + escapeHtml(line) + '</p>'
    }).join('')
    values.edition = `<article class="daily"><div class="edition-layout text-edition">
      <header class="edition-header"><span class="header-art" aria-hidden="true"></span><div class="dateline"><time datetime="${edition.date}">${date}</time>
      <span class="issue-number">Vol. ${edition.date.slice(2, 4)} · No. ${calendarEdition(edition.date).issue_no}</span></div>
      <h1 class="puzzle-title">${values.title}</h1><div class="puzzle-meta"><span>${escapeHtml(edition.genre)}</span><span>${level}</span></div></header>
      <div class="prompt">${paragraphs}</div></div></article>`
  }
  return new Response(shell.replace(/\{\{(title|description|edition|snapshot)\}\}/g, (_, key: string) => values[key]), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' },
  })
}
