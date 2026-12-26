import { defineStore } from 'pinia'
import itinerary from '../../data.json'
import scenery from './scenery.json'
import { readCache, readCloud } from '../composables/useCloudSync'

const bundled = {
  ...itinerary,
  days: itinerary.days.map((day) => ({
    ...day,
    activities: day.activities.map((a) => ({ ...a, imageUrl: a.imageUrl || scenery[a.id] })),
  })),
}

export function webLink(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : ''
}
function photoURL(url) {
  return (
    webLink(url) || (typeof url === 'string' && /^(data:image\/|\.\/|\/[^/])/.test(url) ? url : '')
  )
}
export const number = (n) => String(n).padStart(2, '0')
export const dateLabel = (date) => date.slice(5).replace('-', '.')
export const dayCover = (i) => './journal/day' + ((i % 5) + 1) + '.webp'

export const useTripStore = defineStore('trip', {
  state: () => ({
    data: readCache() ?? bundled,
    status: 'idle',
  }),
  getters: {
    days: (s) => s.data.days,
    family: (s) =>
      (s.data.photos ?? [])
        .filter((p) => photoURL(p?.url))
        .slice()
        .sort((a, b) => b.ts - a.ts),
    sights() {
      const photos = this.days.flatMap((day, dayIndex) =>
        day.activities
          .filter((a) => photoURL(a.imageUrl))
          .map((a) => ({
            url: a.imageUrl,
            caption: a.title,
            dayIndex,
          })),
      )
      // Keep the old planner's preset images separate from family uploads.
      const presets = bundled.days.flatMap((day) =>
        day.activities
          .filter((a) => a.imageUrl)
          .map((a) => ({
            url: a.imageUrl,
            caption: a.title,
          })),
      )
      presets.push({
        url: 'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=80',
        caption: '沖繩居酒屋與美食',
      })
      return photos.concat(presets.filter((preset) => !photos.some((p) => p.url === preset.url)))
    },
    memories() {
      return this.days
        .map((day, dayIndex) => ({
          url: dayCover(dayIndex),
          caption: day.subtitle,
          dayIndex,
        }))
        .concat({ url: './journal/beach.webp', caption: '沖繩海岸' })
    },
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
