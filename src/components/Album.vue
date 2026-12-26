<script setup>
import { computed, ref, watch, nextTick } from 'vue'
import { Images, Play, LayoutGrid, Grid3x3, RefreshCw, ArrowUp } from '@lucide/vue'
import { useTripStore } from '../stores/trip'
import Photo from './Photo.vue'

defineEmits(['view'])
const store = useTripStore()
const tab = ref(store.family.length ? 'family' : 'memories')
const chosen = ref(false)
const compact = ref(false)
const batch = 12
const limits = ref({})
const shown = computed(() => limits.value[tab.value] ?? batch)
const photos = computed(() => store[tab.value])
watch(
  () => store.family.length,
  (count) => {
    if (count && !chosen.value) tab.value = 'family'
  },
)

function select(key) {
  chosen.value = true
  tab.value = key
}
function toTop() {
  window.scrollTo(0, 0)
}
async function more() {
  const first = shown.value
  limits.value[tab.value] = first + batch
  await nextTick()
  const photo = document.querySelectorAll('.grid button')[first]
  photo?.focus({ preventScroll: true })
  photo?.scrollIntoView({ block: 'start' })
}
</script>
<template>
  <section class="album">
    <div class="heading">
      <h1>旅行相簿</h1>
      <button class="play" v-if="photos.length" @click="$emit('view', photos, 0, true)">
        <Play :size="16" fill="currentColor" />播放
      </button>
    </div>
    <div class="tools">
      <button
        v-for="(name, key) in { family: '家族照片', memories: '小島風景', sights: '景點圖庫' }"
        :key="key"
        :aria-pressed="tab === key"
        @click="select(key)"
      >
        {{ name }}
      </button>
      <button
        class="layout"
        :aria-label="compact ? '舒適檢視' : '密集檢視'"
        @click="compact = !compact"
      >
        <component :is="compact ? LayoutGrid : Grid3x3" />
      </button>
    </div>
    <div class="summary">
      <span>{{ Math.min(shown, photos.length) }} / {{ photos.length }} 張</span>
      <span v-if="tab === 'memories'">含 AI 示意風景</span>
      <span role="status" v-if="store.status === 'loading'">讀取中…</span>
      <span role="status" v-if="store.status === 'offline'">更新失敗，顯示本機內容</span>
      <button
        v-if="['offline', 'ready'].includes(store.status)"
        class="refresh"
        @click="store.refresh"
      >
        <RefreshCw :size="14" />{{ store.status === 'offline' ? '重試' : '更新' }}
      </button>
    </div>
    <div v-if="photos.length" class="grid" :class="{ compact }">
      <button
        v-for="(photo, i) in photos.slice(0, shown)"
        :key="photo.url + i"
        @click="$emit('view', photos, i)"
      >
        <Photo :photo="photo" />
        <span v-if="!compact">{{ photo.caption || photo.author || '旅行剪影' }}</span>
      </button>
    </div>
    <div v-else class="empty">
      <Images :size="48" />
      <p>{{ store.status === 'loading' ? '正在翻開相簿…' : '這裡還沒有家族照片。' }}</p>
      <button class="play" @click="select('memories')">先看小島風景</button>
    </div>
    <button class="more play" v-if="photos.length > shown" @click="more">載入更多照片</button>
    <button class="more" v-else-if="photos.length" @click="toTop">
      <ArrowUp :size="18" />回到頂端
    </button>
  </section>
</template>
