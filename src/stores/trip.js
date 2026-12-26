import { defineStore } from 'pinia'
import presets from './scenery.json'
import { readCache, readCloud } from '../composables/useCloudSync'

// Only the date range belongs in the public island view.
const bundled = { trip: { startDate: '2026-08-13', endDate: '2026-08-17' }, days: [] }

function photoURL(url) {
  return typeof url === 'string' && /^(https?:\/\/|data:image\/|\.\/|\/[^/])/.test(url) ? url : ''
}
const dateLabel = (date) => date.slice(5).replace('-', '.')
const memories = [
  ['coast', '古宇利大橋'],
  ['beach', '沖繩海岸'],
  ['day3', '首里城'],
  ['day1', '那霸街景'],
  ['day4', '棕櫚樹下的夕陽'],
  ['day2', '水族館的鯨鯊'],
  ['day5', '雲上的歸途'],
].map(([file, caption]) => ({ url: './journal/' + file + '.webp', caption }))

export const useTripStore = defineStore('trip', {
  state: () => ({
    data: readCache() ?? bundled,
    status: 'idle',
  }),
  getters: {
    family: (s) =>
      (s.data.photos ?? [])
        .filter((p) => photoURL(p?.url))
        .slice()
        .sort((a, b) => b.ts - a.ts),
    sights() {
      const photos = this.data.days.flatMap((day) =>
        day.activities
          .filter((a) => photoURL(a.imageUrl))
          .map((a) => ({
            url: a.imageUrl,
            caption: a.title,
          })),
      )
      // Keep the old planner's preset images separate from family uploads.
      return photos.concat(presets.filter((preset) => !photos.some((p) => p.url === preset.url)))
    },
    memories: () => memories,
    dates({ data }) {
      const start = data.trip.startDate || data.days[0]?.date
      const end = data.trip.endDate || data.days.at(-1)?.date
      if (!start || !end) return ''
      return (
        start.replaceAll('-', '.') +
        ' — ' +
        (start.slice(0, 4) === end.slice(0, 4) ? dateLabel(end) : end.replaceAll('-', '.'))
      )
    },
  },
  actions: {
    async refresh() {
      if (import.meta.env.DEV || this.status === 'loading') return
      this.status = 'loading'
      try {
        this.data = await readCloud()
        this.status = 'ready'
      } catch {
        this.status = 'offline'
      }
    },
  },
})
