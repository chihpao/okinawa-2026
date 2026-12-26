<script setup>
import World from './components/World.vue'

import { computed, onMounted, ref, watch, nextTick } from 'vue'
import { useEventListener } from '@vueuse/core'
import { Map, Images, Play, Camera, Hand, Sparkle } from '@lucide/vue'
import { useTripStore } from './stores/trip'
import { useMotion } from './composables/useMotion'
import Album from './components/Album.vue'
import Viewer from './components/Viewer.vue'

const store = useTripStore()
const album = ref(location.hash === '#album')
const viewer = ref()
const fallback = ref(false)
const pins = [
  { id: 'sea', title: '碧海岸邊', start: 0 },
  { id: 'town', title: '琉球街景', start: 2 },
  { id: 'sunset', title: '日落時分', start: 4 },
  { id: 'fish', title: '海底世界', start: 5 },
]
const slides = computed(() => (store.family.length ? store.family : store.memories))
function showPhotos(...args) {
  viewer.value.open(...args)
}
useMotion()
onMounted(() => store.refresh())
useEventListener(window, 'hashchange', () => {
  album.value = location.hash === '#album'
})
watch(album, async () => {
  await nextTick()
  window.scrollTo(0, 0)
  document.querySelector('main')?.focus({ preventScroll: true })
})
</script>
<template>
  <div :class="album ? 'book' : 'island'">
    <header>
      <a href="#home" class="brand" aria-label="沖繩家族旅行首頁">
        <svg
          width="52"
          viewBox="0 0 56 52"
          fill="none"
          stroke="currentColor"
          stroke-width="3.3"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="28" cy="28" r="16" fill="#ffcb36" />
          <path d="M28 2v4M11 8l3 4M45 8l-3 4M3 22l4 1M53 22l-4 1" />
          <path fill="#5fe1e6" d="M3 31q6-6 13 0t13 0t13 0q6 5 11 0l-3 10H7Z" />
          <path fill="#fff9e6" d="M6 40q5-5 11 0t12 0t12 0q5 4 9 0Q30 58 6 40Z" />
        </svg>
        <span>沖繩家族旅行<b>SUMMER 2026</b></span>
      </a>
      <nav aria-label="主要導覽">
        <a href="#home" :aria-current="!album ? 'page' : undefined"><Map />小島</a>
        <a href="#album" :aria-current="album ? 'page' : undefined"><Images />相簿</a>
      </nav>
    </header>
    <main tabindex="-1">
      <template v-if="!album">
        <World
          v-if="!fallback"
          :pins="pins"
          @fallback="fallback = true"
          @visit="showPhotos(store.memories, pins[$event].start)"
        />
        <div v-else class="scene">
          <picture>
            <source media="(max-aspect-ratio: 4/5)" :srcset="'./journal/pocket.webp'" />
            <img
              :src="'./journal/island.webp'"
              fetchpriority="high"
              alt="沖繩小島插畫，白色燈塔、首里城、摩天輪和鯨鯊"
            />
          </picture>
          <button
            v-for="pin in pins"
            :key="pin.id"
            :class="['pin', pin.id]"
            :aria-label="'看照片・' + pin.title"
            @click="showPhotos(store.memories, pin.start)"
          >
            <span
              ><Camera :size="23" stroke-width="2.6" /><strong>{{ pin.title }}</strong></span
            >
          </button>
        </div>
        <div class="cover-copy" :class="{ mini: !fallback }">
          <h1>
            <Sparkle class="shine" fill="#ffda46" />Okinawa<svg
              class="flower"
              viewBox="-50 -50 100 100"
              aria-hidden="true"
            >
              <path
                d="M-5 10Q-63 25-43 44Q-11 46-5 10M0 10Q39 7 43 38Q13 47 0 10"
                fill="#36bd80"
                stroke="currentColor"
                stroke-width="4"
              />
              <path
                v-for="n in 5"
                :key="n"
                :transform="'rotate(' + n * 72 + ')'"
                d="M-9 5Q-37-43 -5-43Q19-52 17-22Q16-8 6 5"
                fill="#ff6248"
                stroke="currentColor"
                stroke-width="4"
              />
              <circle r="18" fill="#ff6248" />
              <circle r="10" fill="#aa372c" />
              <path
                d="M0 0Q8-14 24-15"
                fill="none"
                stroke="#ffdb4e"
                stroke-width="6"
                stroke-linecap="round"
              />
              <circle cx="25" cy="-16" r="6" fill="#ffdb4e" />
            </svg>
          </h1>
          <p>{{ store.dates }}</p>
        </div>
        <div class="dock" :class="{ game: !fallback }">
          <button class="play" @click="showPhotos(slides, 0, true)">
            <Play fill="currentColor" :size="20" />回憶放映
          </button>
          <span
            ><Hand :size="16" />{{ fallback ? '3D 不可用，點相機看照片' : '滑動畫面轉視角' }}</span
          >
        </div>
      </template>
      <Album v-else @view="showPhotos" />
    </main>
  </div>
  <Viewer ref="viewer" />
</template>
