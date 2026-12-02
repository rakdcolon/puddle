import { getCalendar } from '@/lib/daily/catalog'

export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json(getCalendar(), { headers: { 'Cache-Control': 'no-store' } })
}
