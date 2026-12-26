<script setup>
import { computed, ref } from 'vue'
import { Images, Play } from '@lucide/vue'
import { useTripStore, number } from '../stores/trip'
import Photo from './Photo.vue'
defineEmits(['view'])
const store = useTripStore()
const tab = ref('family')
const filter = ref(-1)
const photos = computed(() =>
  store[tab.value].filter((p) => filter.value === -1 || Number(p.dayIndex) === filter.value),
)
function selectTab(key) {
  tab.value = key
  filter.value = -1
}
</script>
<template>
  <section class="wrap page">
    <div class="heading">
      <h2>旅行相簿 <small>ALBUM</small></h2>
      <button v-if="photos.length" class="play" @click="$emit('view', photos, 0, true)">
        <Play :size="15" />播放
      </button>
    </div>
    <div class="filters">
      <button
        v-for="(title, key) in { family: '家族照片', sights: '景點照片', memories: '篇章封面' }"
        :key="key"
        :aria-pressed="tab === key"
        @click="selectTab(key)"
      >
        {{ title }}
      </button>
      <select v-model="filter" aria-label="相簿日期">
        <option :value="-1">全部日期</option>
        <option v-for="(day, i) in store.days" :key="day.date" :value="i">Day {{ i + 1 }}</option>
      </select>
    </div>
    <div v-if="photos.length" class="grid">
      <button v-for="(p, i) in photos" :key="p.url + i" @click="$emit('view', photos, i)">
        <Photo :photo="p" />
        <span v-if="p.dayIndex >= 0">DAY {{ number(Number(p.dayIndex) + 1) }} · </span
        >{{ p.caption || p.author || '旅途剪影' }}
      </button>
    </div>
    <div v-else class="empty">
      <Images :size="36" />
      <p v-if="store.status === 'loading'">正在翻開相簿…</p>
      <p v-else-if="filter !== -1">這一天還沒有照片。</p>
      <p v-else>
        {{ tab === 'family' ? '等家人的照片到齊，就能在這裡一起回味。' : '這裡還沒有照片。' }}
      </p>
      <button class="play" @click="selectTab('memories')">瀏覽篇章封面</button>
    </div>
  </section>
</template>
