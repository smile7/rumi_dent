import { describe, expect, it } from 'vitest'

import type { OpeningHours } from '@/lib/content'

import { addressLines, hoursRows } from './footer'

describe('addressLines', () => {
  it('joins postal code and city, skips empty parts', () => {
    expect(
      addressLines({
        street: 'ул. „Борисова“ 12',
        postalCode: '7000',
        city: 'Русе',
        countryCode: 'BG',
      }),
    ).toEqual(['ул. „Борисова“ 12', '7000 Русе'])
    expect(addressLines({ city: 'Русе', countryCode: 'BG' })).toEqual(['Русе'])
    expect(addressLines({ countryCode: 'BG' })).toEqual([])
  })
})

describe('hoursRows', () => {
  const hours: OpeningHours[] = [
    { days: ['Mo', 'Tu', 'We', 'Th', 'Fr'], opens: '09:00', closes: '18:00' },
    { days: ['Sa'], opens: '09:00', closes: '13:00', note: 'by appointment' },
  ]

  it('lists each weekday with a full name', () => {
    expect(hoursRows('en', hours)).toEqual([
      { days: 'Monday', time: '09:00–18:00' },
      { days: 'Tuesday', time: '09:00–18:00' },
      { days: 'Wednesday', time: '09:00–18:00' },
      { days: 'Thursday', time: '09:00–18:00' },
      { days: 'Friday', time: '09:00–18:00' },
      { days: 'Saturday', time: '09:00–13:00', note: 'by appointment' },
      { days: 'Sunday', time: null },
    ])
  })

  it('merges split CMS entries onto the same day and has no rows without hours', () => {
    const split: OpeningHours[] = [
      { days: ['Mo', 'Tu', 'Th'], opens: '09:00', closes: '18:00' },
      { days: ['We', 'Fr'], opens: '09:00', closes: '14:00' },
    ]
    const rows = hoursRows('bg', split)
    expect(rows.find((r) => r.days === 'Сряда')?.time).toBe('09:00–14:00')
    expect(rows.find((r) => r.days === 'Вторник')?.time).toBe('09:00–18:00')
    expect(hoursRows('bg', [])).toEqual([])
  })

  it('shows every day when one spec covers the week', () => {
    const everyDay: OpeningHours[] = [
      { days: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], opens: '08:00', closes: '00:00' },
    ]
    expect(hoursRows('bg', everyDay)).toHaveLength(7)
    expect(hoursRows('bg', everyDay)[0]?.time).toBe('08:00–24:00')
  })
})
