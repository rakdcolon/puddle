// Walk calendar dates, not local 24-hour intervals. A later puzzle cannot fill a hole.
export function firstMissingDate(today: string, scheduled: { has(date: string): boolean }) {
  const day = new Date(today + 'T00:00:00Z')
  while (scheduled.has(day.toISOString().slice(0, 10))) {
    day.setUTCDate(day.getUTCDate() + 1)
  }
  return day.toISOString().slice(0, 10)
}
