<script setup>
import { computed, watch, nextTick } from 'vue'
import { MapPin, ArrowRight } from '@lucide/vue'
import { useTripStore, number, dateLabel, webLink } from '../stores/trip'
import Photo from './Photo.vue'

const props = defineProps({ index: Number })
defineEmits(['view'])
const store = useTripStore()
const day = computed(() => store.days[props.index])
const stops = computed(() =>
  [...(day.value?.activities ?? [])].sort((a, b) =>
    (a.startTime || '99:99').localeCompare(b.startTime || '99:99'),
  ),
)
const family = computed(() => store.family.filter((p) => Number(p.dayIndex) === props.index))
const sights = computed(() => store.sights.filter((p) => p.dayIndex === props.index))
function photoIndex(stop) {
  return sights.value.findIndex((p) => p.url === stop.imageUrl && p.caption === stop.title)
}
watch(
  day,
  async () => {
    await nextTick()
    document
      .querySelector('.tabs [aria-current]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  },
  { immediate: true },
)
</script>
<template>
  <section class="wrap page">
    <h2>每日行程 <small>ITINERARY</small></h2>
    <nav class="tabs" aria-label="選擇日期">
      <a
        v-for="(item, i) in store.days"
        :key="item.date"
        :href="'#day-' + (i + 1)"
        :aria-current="index === i ? 'date' : undefined"
      >
        <b>DAY {{ number(i + 1) }}</b
        >{{ dateLabel(item.date) }} {{ item.dayOfWeek }}
      </a>
    </nav>
    <div v-if="day" class="timeline" :key="day.date">
      <h3>{{ day.subtitle || day.label }}</h3>
      <article v-for="(stop, i) in stops" :key="stop.id ?? i">
        <time
          >{{ stop.startTime || '—' }}<span>{{ stop.endTime }}</span></time
        >
        <div>
          <h4>{{ stop.title }}</h4>
          <p v-if="stop.description">{{ stop.description }}</p>
          <p v-if="stop.notes">{{ stop.notes }}</p>
          <a
            v-if="webLink(stop.mapUrl)"
            class="map"
            :href="stop.mapUrl"
            target="_blank"
            rel="noopener noreferrer"
            ><MapPin :size="16" />查看地圖</a
          >
          <button
            v-if="photoIndex(stop) >= 0"
            class="preview"
            @click="$emit('view', sights, photoIndex(stop))"
          >
            <Photo :photo="{ url: stop.imageUrl, caption: stop.title }" />
          </button>
        </div>
      </article>
      <div v-if="family.length" class="grid">
        <button v-for="(p, i) in family" :key="i" @click="$emit('view', family, i)">
          <Photo :photo="p" />
        </button>
      </div>
    </div>
    <p v-if="!stops.length" class="empty">還沒有留下這一天的足跡。</p>
    <a class="next" :href="index + 1 < store.days.length ? '#day-' + (index + 2) : '#album'"
      >{{ index + 1 < store.days.length ? '下一天' : '旅行相簿' }} <ArrowRight :size="19"
    /></a>
  </section>
</template>
