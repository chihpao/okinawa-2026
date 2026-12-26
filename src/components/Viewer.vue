<script setup>
import { ref, shallowRef, computed, watch } from 'vue'
import { useIntervalFn, usePreferredReducedMotion, useSwipe } from '@vueuse/core'
import { X, ArrowLeft, ArrowRight, Pause, Play } from '@lucide/vue'
import Photo from './Photo.vue'

const dialog = ref()
const list = shallowRef([])
const index = ref(0)
const photo = computed(() => list.value[index.value])
const reduced = usePreferredReducedMotion()
function advance(step) {
  index.value = (index.value + step + list.value.length) % list.value.length
}
const { pause, resume, isActive } = useIntervalFn(() => advance(1), 5000, { immediate: false })
function change(step) {
  pause()
  advance(step)
}
function open(items, start, play = false) {
  list.value = items
  index.value = start
  dialog.value.showModal()
  dialog.value.focus()
  if (play && items.length > 1) resume()
}
watch(reduced, () => pause())
useSwipe(dialog, {
  onSwipeEnd(_, direction) {
    if (direction === 'left') change(1)
    if (direction === 'right') change(-1)
  },
})
defineExpose({ open })
function reset() {
  pause()
  list.value = []
}
</script>
<template>
  <dialog
    ref="dialog"
    aria-label="回憶放映"
    @close="reset"
    @keydown.left.prevent="change(-1)"
    @keydown.right.prevent="change(1)"
  >
    <template v-if="photo">
      <button class="close circle" aria-label="關閉" @click="dialog.close()"><X /></button>
      <Photo :key="index" :photo="photo" large />
      <p>{{ photo.caption }} {{ photo.author ? ' · ' + photo.author : '' }}</p>
      <div class="controls">
        <button v-if="list.length > 1" class="circle" aria-label="上一張" @click="change(-1)">
          <ArrowLeft />
        </button>
        {{ index + 1 }} / {{ list.length }}
        <button v-if="list.length > 1" class="circle" aria-label="下一張" @click="change(1)">
          <ArrowRight />
        </button>
        <button
          v-if="list.length > 1"
          class="circle"
          :aria-label="isActive ? '暫停' : '播放'"
          @click="isActive ? pause() : resume()"
        >
          <component :is="isActive ? Pause : Play" :size="17" />
        </button>
      </div>
    </template>
  </dialog>
</template>
