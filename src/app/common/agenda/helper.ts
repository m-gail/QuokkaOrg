import type { AgendaEvent } from '@/org/types'

function getFileBasename(event: AgendaEvent) {
  const path = event.fileRelativePath.split('/')
  const filename = path[path.length - 1]
  return filename.replace(/\.org$/, '')
}

export function getBreadcrumbs(event: AgendaEvent): string[] {
  return [getFileBasename(event), ...event.breadcrumbs]
}

export function generateInternalId(agendaEvent: AgendaEvent, date: string) {
  return `${date}_${agendaEvent.time ?? 'NOTIME'}_${agendaEvent.breadcrumbs.join('_')}_${agendaEvent.fileRelativePath}`
}
