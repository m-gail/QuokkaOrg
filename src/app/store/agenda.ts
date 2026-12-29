import { defineStore, type StateTree } from 'pinia'
import type { AgendaCache, ListDirCache } from '../common/agenda/cache/types'
import { filterAgenda, type AgendaFilter } from '@/org/filter/filterAgenda'
import { sortAgenda } from '@/org/sort'
import { DirectoryPicker, type File } from '@/components/directoryPicker'
import { updateAgendaCache } from '../common/agenda/cache/updateAgendaCache'
import { refreshSingleFile, updateListDirCache } from '../common/agenda/cache/updateListDirCache'
import { rescheduleNotifications } from '../common/agenda/notifications/schedule'
import { now } from '../../org/date'
import {
  expandRepeats,
  replaceRepeatsWithNext,
  type AgendaExpandFilter,
} from '@/org/repeat/repeats'

type AgendaStore = {
  listDirCache: ListDirCache | null
  agendaCache: AgendaCache
  timestamp: number
  updating: boolean
  progressEstimate: number
  storeVersion: number
}

const CURRENT_STORE_VERSION = 1

function getDefaultState(): AgendaStore {
  return {
    storeVersion: CURRENT_STORE_VERSION,
    agendaCache: { knownFiles: [], cachedAgenda: { days: [] } },
    listDirCache: null,
    timestamp: 0,
    updating: false,
    progressEstimate: 0,
  }
}

export const useAgendaStore = defineStore('agenda', {
  state: () => getDefaultState(),
  getters: {
    getAgenda: (state) => {
      return (filters: AgendaExpandFilter) => {
        return sortAgenda(
          filterAgenda(expandRepeats(state.agendaCache.cachedAgenda, filters), filters),
        )
      }
    },
    getSearchAgenda: (state) => {
      return (filters: AgendaFilter) => {
        return sortAgenda(
          filterAgenda(replaceRepeatsWithNext(state.agendaCache.cachedAgenda, now()), filters),
        )
      }
    },
  },
  actions: {
    async tryTriggerUpdate(directory: string, ignoredFolders: string[], force: boolean = false) {
      if ((!isOutdated(this.timestamp) || directory == '') && !force) {
        return
      }
      this.progressEstimate = 1
      this.updating = true
      this.timestamp = now().getTime()
      const oldListDirCache = this.listDirCache
      const newListDirCache = await updateListDirCache(
        oldListDirCache,
        async () =>
          (
            await DirectoryPicker.recursivelyListDirectory({
              path: directory,
              ignoredFolders: ignoredFolders,
            })
          ).files,
      )
      this.progressEstimate = 50

      const oldCache = this.agendaCache
      const newCache = await updateAgendaCache(
        oldCache,
        newListDirCache.files,
        async (path) => (await DirectoryPicker.readFile(path)).content,
        (progressEstimate) => (this.progressEstimate = 50 + 0.5 * progressEstimate),
      )

      rescheduleNotifications(newCache.cachedAgenda).then()

      this.agendaCache = newCache
      this.listDirCache = newListDirCache
      this.updating = false
    },
    async refreshSingleFile(fileToRefresh: File) {
      this.progressEstimate = 1
      this.updating = true
      this.timestamp = now().getTime()
      const oldListDirCache = this.listDirCache
      const newListDirCache = refreshSingleFile(oldListDirCache, fileToRefresh)
      this.progressEstimate = 50

      const oldCache = this.agendaCache
      const newCache = await updateAgendaCache(
        oldCache,
        newListDirCache.files,
        async (path) => (await DirectoryPicker.readFile(path)).content,
        (progressEstimate) => (this.progressEstimate = 50 + 0.5 * progressEstimate),
      )

      rescheduleNotifications(newCache.cachedAgenda).then()

      this.agendaCache = newCache
      this.listDirCache = newListDirCache
      this.updating = false
    },
    clearCache() {
      this.agendaCache = { knownFiles: [], cachedAgenda: { days: [] } }
      this.listDirCache = null
      this.timestamp = 0
    },
  },
  persist: {
    serializer: {
      serialize: JSON.stringify,
      deserialize: (value: string): StateTree => {
        let parsed: StateTree | null
        try {
          parsed = JSON.parse(value)
        } catch {
          console.log('Invalid stored state, discarding')
          return getDefaultState()
        }
        if (parsed?.storeVersion == null || parsed.storeVersion < CURRENT_STORE_VERSION) {
          console.log('Old store version, discarding')
          return getDefaultState()
        }
        return parsed
      },
    },
  },
})

function isOutdated(timestamp: number) {
  const currentTimestamp = now().getTime()
  return currentTimestamp > timestamp + 60_000
}
