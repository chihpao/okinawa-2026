const GAS_URL =
  'https://script.google.com/macros/s/AKfycbyyOxIV_zj1nLN97jCWl8uPY1ecYPDKkbHd3cUjrEH86cPhbphzFL_GzecPzGSSopu5/exec'

// The old planner also stores unpublished edits. Never replace that snapshot.
const cacheKey = 'okinawa-journal-v1'
export function validTrip(data) {
  return (
    !!data?.trip &&
    typeof data.trip === 'object' &&
    [data.trip.startDate, data.trip.endDate].every(
      (value) => value == null || typeof value === 'string',
    ) &&
    Array.isArray(data.days) &&
    data.days.every(
      (day) =>
        typeof day?.date === 'string' &&
        Array.isArray(day.activities) &&
        day.activities.every((a) => typeof a?.title === 'string'),
    ) &&
    (data.photos == null || Array.isArray(data.photos))
  )
}

export function readCache() {
  for (const key of [cacheKey, 'okinawa-data-v5']) {
    try {
      const data = JSON.parse(localStorage.getItem(key))
      if (validTrip(data)) return data
    } catch {
      /* Storage blocked or obsolete snapshot. Try the next source. */
    }
  }
}

export async function readCloud() {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(GAS_URL, { signal: controller.signal, cache: 'no-store' })
    if (!response.ok) throw new Error('讀取失敗')
    const data = await response.json()
    if (!validTrip(data)) throw new Error('行程格式錯誤')
    try {
      localStorage.setItem(cacheKey, JSON.stringify(data))
    } catch {
      /* Quota exceeded */
    }
    return data
  } finally {
    clearTimeout(timeout)
  }
}
