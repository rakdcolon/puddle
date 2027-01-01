import type { NextRequest } from 'next/server'
import { getPublishedEdition } from '@/lib/daily/catalog'

export function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams
  const date = query.get('date') ?? query.get('date_active') ?? query.get('id')
  let location = date && getPublishedEdition(date) ? '/#puzzle/' + date : '/'
  if (query.has('frame_id') || request.cookies.has('puddle.activity')) {
    location = '/classic/puzzle' + request.nextUrl.search
  }
  return new Response(null, {
    status: 307,
    headers: { Location: location, 'Cache-Control': 'private, no-store' },
  })
}
