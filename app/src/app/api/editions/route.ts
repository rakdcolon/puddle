import { coverage, getCalendar } from '@/lib/daily/catalog'

export const dynamic = 'force-dynamic'

export function GET() {
  const calendar = getCalendar()
  return Response.json({ ...calendar, firstMissingDate: coverage(calendar.today) }, { headers: { 'Cache-Control': 'no-store' } })
}
