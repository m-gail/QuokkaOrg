import { describe, expect, test } from 'vitest'
import type { Agenda, AgendaEvent, AgendaRepeat } from '../types'
import { expandRepeats } from './repeats'
import { dateFromEvent } from '../../app/common/date'

const DAY_1 = '2026-11-10'
const DAY_2 = '2026-10-04'

const monthly = namedEvent('monthly', { initialDate: DAY_1, unit: 'm', step: 1 })
const biWeekly = namedEvent('bi-weekly', { initialDate: DAY_2, unit: 'w', step: 2 })

const TEST_AGENDA: Agenda = {
  days: [
    {
      date: DAY_1,
      events: [
        namedEvent('yearly', { initialDate: DAY_1, unit: 'y', step: 1 }),
        monthly,
        namedEvent('no-repeat'),
      ],
    },
    {
      date: DAY_2,
      events: [biWeekly, namedEvent('no-repeat')],
    },
  ],
}

describe('expandRepeats', () => {
  test('after initialDate with expected repeats', () => {
    const expanded = expand('2026-11-02', '2027-01-14')
    expect(expanded).toEqual({
      days: [
        ...TEST_AGENDA.days,
        {
          date: '2026-12-10',
          events: [monthly],
        },
        {
          date: '2027-01-10',
          events: [monthly, biWeekly],
        },
        {
          date: '2026-11-15',
          events: [biWeekly],
        },
        {
          date: '2026-11-29',
          events: [biWeekly],
        },
        {
          date: '2026-12-13',
          events: [biWeekly],
        },
        {
          date: '2026-12-27',
          events: [biWeekly],
        },
      ],
    })
  })

  test('after initialDate without expected repeats', () => {
    const expanded = expand('2026-11-30', '2026-12-09')
    expect(expanded).toEqual(TEST_AGENDA)
  })

  test('before initialDate', () => {
    const expanded = expand('2026-09-01', '2026-10-01')
    expect(expanded).toEqual(TEST_AGENDA)
  })
})

function expand(from: string, to: string) {
  return expandRepeats(TEST_AGENDA, {
    dayFilter: { startDate: dateFromEvent(from), endDate: dateFromEvent(to) },
  })
}

function namedEvent(name: string, repeat?: AgendaRepeat): AgendaEvent {
  return {
    breadcrumbs: [name],
    fileRelativePath: '/index.org',
    repeat,
    urgency: 'NONE',
  }
}
