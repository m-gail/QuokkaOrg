export function getDateRange(startDate: Date, numberOfDays: number): [Date, Date] {
  const rangeStart = new Date(startDate)
  rangeStart.setHours(0, 0, 0, 0)
  const rangeEnd = new Date(rangeStart)
  rangeEnd.setDate(rangeEnd.getDate() + (numberOfDays - 1))
  rangeEnd.setHours(23, 59, 59, 999)
  return [rangeStart, rangeEnd]
}

export function getNextDay(date: Date, count: number = 1) {
  const nextDay = new Date(date)
  nextDay.setDate(nextDay.getDate() + count)
  return nextDay
}

export function getPreviousDay(date: Date, count: number = 1) {
  const previousDay = new Date(date)
  previousDay.setDate(previousDay.getDate() - count)
  return previousDay
}

export function getNextMonth(date: Date, count: number = 1) {
  const nextDay = new Date(date)
  nextDay.setMonth(nextDay.getMonth() + count)
  return nextDay
}

export function getPreviousMonth(date: Date) {
  const previousDay = new Date(date)
  previousDay.setMonth(previousDay.getMonth() - 1)
  return previousDay
}

export function getNextWeek(date: Date, count: number = 1) {
  return getNextDay(date, 7 * count)
}

export function getNextYear(date: Date, count: number = 1) {
  const nextYear = new Date(date)
  nextYear.setFullYear(nextYear.getFullYear() + count)
  return nextYear
}

export function getStartOfMonth(date: Date) {
  const page = new Date(date)
  page.setDate(1)
  return page
}

export function isSameDay(d1: Date, d2: Date) {
  return formatIsoDate(d1) === formatIsoDate(d2)
}

export function getDayDiff(d1: Date, d2: Date) {
  const first = new Date(d1)
  first.setHours(0, 0, 0, 0)
  const second = new Date(d2)
  second.setHours(0, 0, 0, 0)
  return Math.abs(Math.round((first.getTime() - second.getTime()) / (1000 * 60 * 60 * 24)))
}

export function dateFromEvent(date: string, time?: string): Date {
  const result = new Date(Date.parse(`${date}`))
  if (time != null) {
    const hour = parseInt(time.substring(0, 2))
    const minute = parseInt(time.substring(3, 5))
    result.setHours(hour)
    result.setMinutes(minute)
  }
  return result
}

const ONLY_WEEKDAY = Intl.DateTimeFormat('en-US', {
  weekday: 'short',
})

const DATE_WITH_WEEKDAY = Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
})

const DATE = Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
})

const DATE_SHORT = Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'numeric',
})

const MONTH_AND_YEAR = Intl.DateTimeFormat(undefined, {
  month: 'long',
  year: 'numeric',
})

export function formatDateWithWeekDay(date: Date) {
  return DATE_WITH_WEEKDAY.format(date)
}

export function formatDate(date: Date) {
  return DATE.format(date)
}

export function formatDateShort(date: Date) {
  return DATE_SHORT.format(date)
}

export function formatMonthAndYear(date: Date) {
  return MONTH_AND_YEAR.format(date)
}

export function formatIsoDate(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().split('T')[0]
}

export function formatOrgModDate(date: Date, startTime: string, endTime: string) {
  let dateStr = `${formatIsoDate(date)} ${ONLY_WEEKDAY.format(date)}`
  if (startTime !== '') {
    dateStr += ` ${startTime}`
  }
  if (endTime !== '') {
    dateStr += `-${endTime}`
  }
  return `<${dateStr}>`
}

export function now(): Date {
  return new Date()
}
