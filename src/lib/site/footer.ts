import type { Locale } from '@/config/i18n'
import type { Address, OpeningHours } from '@/lib/content'
import {
  formatTimeRange,
  formatWeekdayName,
  weekdays,
  type Weekday,
} from '@/lib/i18n/format'

/** `{ street, postalCode, city }` → `['ул. „Борисова“ 12', '7000 Русе']`. Empty parts are skipped. */
export function addressLines(address: Address): string[] {
  const place = [address.postalCode, address.city].filter(Boolean).join(' ')
  return [address.street, place].filter((line): line is string => Boolean(line))
}

/** One row per weekday (full name), Monday first. Days not listed in Sanity are closed (`time: null`). */
export type HoursRow = { days: string; time: string | null; note?: string }

export function hoursRows(locale: Locale, hours: readonly OpeningHours[]): HoursRow[] {
  if (hours.length === 0) return []

  const byDay = new Map<Weekday, { time: string; note?: string }>()
  for (const entry of hours) {
    const time = formatTimeRange(entry.opens, entry.closes)
    for (const day of entry.days) {
      byDay.set(day, {
        time,
        ...(entry.note ? { note: entry.note } : {}),
      })
    }
  }

  return weekdays.map((day) => {
    const open = byDay.get(day)
    return {
      days: formatWeekdayName(locale, day, 'long'),
      time: open?.time ?? null,
      ...(open?.note ? { note: open.note } : {}),
    }
  })
}