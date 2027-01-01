import { expect, test } from 'vitest'
import { firstMissingDate } from '@/lib/daily/coverage'

test.each([
  ['2027-01-01', [], '2027-01-01'],
  ['2027-01-01', ['2027-01-02'], '2027-01-01'],
  ['2027-01-01', ['2027-01-01', '2027-01-03'], '2027-01-02'],
  ['2026-12-31', ['2027-01-01', '2026-12-31'], '2027-01-02'],
  ['2028-02-28', ['2028-02-28', '2028-02-29'], '2028-03-01'],
  ['2027-03-14', ['2027-03-14', '2027-03-15'], '2027-03-16'],
  ['2027-11-07', ['2027-11-07', '2027-11-08'], '2027-11-09'],
] as const)('first gap starting %s with %j', (today, dates, expected) => {
  expect(firstMissingDate(today, new Set<string>(dates))).toBe(expected)
})
