<script setup>
import { computed, onMounted, ref, watch, nextTick } from 'vue'
import { useEventListener } from '@vueuse/core'
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  House,
  Images,
  MapPin,
  Play,
  RefreshCw,
} from '@lucide/vue'
import { useTripStore, dayCover, number, dateLabel } from './stores/trip'
import { useMotion } from './composables/useMotion'
import DayView from './components/DayView.vue'
import Album from './components/Album.vue'
import Viewer from './components/Viewer.vue'

const store = useTripStore()
const hash = ref(location.hash)
const viewer = ref()
const index = computed(() =>
  Math.min(
    Math.max(0, store.days.length - 1),
    Math.max(0, Number(hash.value.match(/^#day-(\d+)$/)?.[1] || 1) - 1),
  ),
)
const section = computed(() =>
  hash.value === '#album' ? 'album' : hash.value.startsWith('#day-') ? 'day' : 'home',
)
const home = computed(() => section.value === 'home')
const navigation = computed(() => [
  { id: 'home', href: '#home', name: '首頁', icon: House },
  { id: 'day', href: '#day-' + (index.value + 1), name: '每日行程', icon: BookOpen },
  { id: 'album', href: '#album', name: '旅行相簿', icon: Images },
])
function showPhotos(...args) {
  viewer.value.open(...args)
}
function play() {
  viewer.value.open(store.family.length ? store.family : store.memories, 0, true)
}
useMotion()
onMounted(() => store.refresh())
useEventListener(window, 'hashchange', () => {
  hash.value = location.hash
})
watch(hash, async () => {
  await nextTick()
  window.scrollTo(0, 0)
  document.querySelector('main')?.focus({ preventScroll: true })
})
</script>

<template>
  <header :class="{ overlay: home }">
    <div class="wrap bar">
      <a href="#home" class="brand" aria-label="島嶼手記首頁">
        <svg viewBox="0 0 48 40" width="46" aria-hidden="true">
          <circle cx="24" cy="14" r="10" fill="#f69061" />
          <path
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            d="M2 22Q8 17 16 22T31 22T46 22M4 28Q10 23 17 28T31 28T44 28M10 34Q13 32 19 35T33 34"
          /></svg
        >島嶼手記
      </a>
      <nav aria-label="主要導覽">
        <a
          v-for="link in navigation"
          :key="link.id"
          :href="link.href"
          :aria-current="section === link.id ? 'page' : undefined"
          @click="hash === link.href && window.scrollTo(0, 0)"
        >
          <component :is="link.icon" :size="22" />{{ link.name }}
        </a>
      </nav>
      <button class="play" @click="play"><Play :size="14" fill="currentColor" />回憶放映</button>
    </div>
  </header>

  <main tabindex="-1">
    <template v-if="home">
      <section class="cover">
        <picture>
          <source media="(max-width: 650px)" :srcset="'./journal/mobile.webp'" />
          <img
            :src="'./journal/coast.webp'"
            alt="古宇利大橋與碧藍海灣的示意風景"
            fetchpriority="high"
          />
        </picture>
        <div class="wrap cover-inner">
          <div class="cover-copy">
            <div class="eyebrow">FAMILY TRAVEL JOURNAL</div>
            <h1>沖繩<span lang="en">Okinawa</span></h1>
            <div class="dates">{{ store.dates }} <i></i> 家族旅行</div>
          </div>
          <div class="cover-foot">
            <button @click="$refs.chapters.scrollIntoView({ behavior: 'instant' })">
              <span class="circle"><ArrowDown :size="18" /></span>往下探索
            </button>
            <span><MapPin :size="16" />古宇利大橋・沖繩</span>
          </div>
        </div>
      </section>
      <section ref="chapters" class="wrap chapters">
        <div class="heading">
          <h2>每日行程 <small>ITINERARY</small></h2>
          <a v-if="store.days.length" href="#day-1">查看行程 <ArrowUpRight :size="18" /></a>
        </div>
        <div class="strip">
          <a v-for="(day, i) in store.days" :key="day.date" :href="'#day-' + (i + 1)">
            <img :src="dayCover(i)" alt="" loading="lazy" decoding="async" />
            <span>DAY {{ number(i + 1) }}</span>
            <div>
              <b>{{ dateLabel(day.date) }} 週{{ day.dayOfWeek }}</b
              >{{ day.subtitle || day.label }}
            </div>
          </a>
        </div>
        <p v-if="!store.days.length" class="empty">這趟旅程還沒有行程紀錄。</p>
        <div class="heading album-link">
          <h2>旅行相簿 <small>ALBUM</small></h2>
          <a href="#album">瀏覽相簿 <ArrowUpRight :size="18" /></a>
        </div>
        <a href="#album" class="album-banner">
          <img :src="'./journal/beach.webp'" loading="lazy" alt="沖繩海岸" />
          <span>家族相簿 · {{ store.family.length }} 張照片</span>
        </a>
      </section>
    </template>
    <DayView v-else-if="section === 'day'" :index="index" @view="showPhotos" />
    <Album v-else @view="showPhotos" />
    <div class="status wrap" role="status">
      <span v-if="store.status === 'loading'">正在讀取最新旅程…</span>
      <span v-if="store.status === 'offline'">無法更新，正在顯示本機紀錄。</span>
      <button v-if="['offline', 'ready'].includes(store.status)" @click="store.refresh">
        <RefreshCw :size="15" />{{ store.status === 'offline' ? '重試' : '更新旅程' }}
      </button>
    </div>
  </main>
  <footer class="wrap">
    沖繩 · {{ store.data.trip.title }} <span>封面與每日篇章使用 AI 示意圖</span>
  </footer>
  <Viewer ref="viewer" />
</template>
