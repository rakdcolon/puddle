import { editionSolution, getPublishedEdition, matchesAnswer, publicEdition } from '@/lib/daily/catalog'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ date: string }> }
const maxBodyBytes = 4096

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function GET(_request: Request, { params }: Context) {
  const edition = getPublishedEdition((await params).date)
  if (!edition) return json({ error: 'Edition unavailable' }, 404)
  return json(publicEdition(edition))
}

async function readSubmission(request: Request): Promise<unknown> {
  if (!request.body) throw new SyntaxError('Missing body')
  const reader = request.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0
  let text = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBodyBytes) {
        await reader.cancel()
        throw new RangeError('Body too large')
      }
      text += decoder.decode(value, { stream: true })
    }
    return JSON.parse(text + decoder.decode())
  } finally {
    reader.releaseLock()
  }
}

export async function POST(request: Request, { params }: Context) {
  const edition = getPublishedEdition((await params).date)
  if (!edition) return json({ error: 'Edition unavailable' }, 404)

  let body: unknown
  try {
    body = await readSubmission(request)
  } catch (error) {
    if (error instanceof RangeError) return json({ error: 'Request too large' }, 413)
    return json({ error: 'Invalid JSON' }, 400)
  }
  if (!body || typeof body !== 'object' || Object.keys(body).length !== 1) {
    return json({ error: 'Submit one guess or request a reveal' }, 400)
  }
  if ('reveal' in body && body.reveal === true) {
    return json({ correct: false, ...editionSolution(edition) })
  }
  if (!('guess' in body) || typeof body.guess !== 'string' || !body.guess.trim() || body.guess.length > 300) {
    return json({ error: 'Enter a guess between 1 and 300 characters' }, 400)
  }
  if (!matchesAnswer(body.guess, edition)) return json({ correct: false })
  return json({ correct: true, ...editionSolution(edition) })
}
