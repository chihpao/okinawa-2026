<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useEventListener } from '@vueuse/core'
import { ArrowBigUp, Camera, Zap, Compass } from '@lucide/vue'
defineProps({ pins: Array })
const emit = defineEmits(['fallback', 'visit'])
const canvas = ref(),
  near = ref(-1),
  stick = ref({ x: 0, y: 0 }),
  ready = ref(false)
const keys = new Set()
let pointer,
  dispose,
  alive = true
const held = (...codes) => Number(codes.some((k) => keys.has(k)))
let orbit = null
const boost = ref(false)
function rotateStart(e) {
  if (orbit) return
  canvas.value.setPointerCapture(e.pointerId)
  orbit = { id: e.pointerId, x: e.clientX, y: e.clientY }
}
function rotate(e) {
  if (orbit?.id !== e.pointerId) return
  control.yaw -= ((e.clientX - orbit.x) * 5) / canvas.value.clientWidth
  control.pitch = Math.max(
    -0.12,
    Math.min(0.52, control.pitch - ((e.clientY - orbit.y) * 1.6) / canvas.value.clientHeight),
  )
  orbit.x = e.clientX
  orbit.y = e.clientY
}
function resetView() {
  control.yaw = control.pitch = 0
}
const control = {
  yaw: 0,
  pitch: 0,
  running: () => boost.value || held('ShiftLeft', 'ShiftRight'),
  near,
  jump: false,
  axis: () => [
    stick.value.x + held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
    stick.value.y + held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
  ],
}
function release() {
  pointer = null
  stick.value = { x: 0, y: 0 }
}
function drag(e) {
  if (pointer !== e.pointerId) return
  const b = e.currentTarget.getBoundingClientRect()
  const x = e.clientX - b.left - b.width / 2,
    y = e.clientY - b.top - b.height / 2
  const scale = Math.max(b.width * 0.32, Math.hypot(x, y))
  stick.value = { x: x / scale, y: y / scale }
}
function start(e) {
  pointer = e.pointerId
  e.currentTarget.setPointerCapture(pointer)
  drag(e)
}
function clear() {
  keys.clear()
  orbit = null
  boost.value = false
  release()
  control.jump = false
}
function visit() {
  clear()
  emit('visit', near.value)
}
useEventListener(window, 'keydown', (e) => {
  if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.code === 'KeyR') resetView()
  if (e.code.startsWith('Shift')) keys.add(e.code)
  if (e.code === 'KeyE' && near.value >= 0 && !e.repeat) visit()
  if (!/^(Arrow(Up|Down|Left|Right)|Key[WASD]|Space)$/.test(e.code)) return
  if (e.code === 'Space' && e.target.closest('button,a')) return
  e.preventDefault()
  keys.add(e.code)
  if (e.code === 'Space' && !e.repeat) control.jump = true
})
useEventListener(window, 'keyup', (e) => keys.delete(e.code))
useEventListener(window, 'blur', clear)
useEventListener(document, 'visibilitychange', clear)
useEventListener(document, 'focusin', (e) => {
  if (e.target.closest('dialog')) clear()
})
onMounted(async () => {
  try {
    const { createWorld } = await import('../island')
    if (!alive) return
    dispose = createWorld(canvas.value, control)
    ready.value = true
  } catch (error) {
    console.warn('3D unavailable', error)
    emit('fallback')
  }
})
onUnmounted(() => {
  alive = false
  dispose?.()
})
</script>
<template>
  <canvas
    ref="canvas"
    class="world"
    @pointerdown.prevent="rotateStart"
    @pointermove="rotate"
    @lostpointercapture="orbit = null"
    aria-label="風獅爺探索沖繩小島"
    @webglcontextlost="emit('fallback')"
  />
  <div v-if="!ready" class="loading">正在登島…</div>
  <template v-else>
    <button class="boost" :aria-pressed="boost" @click="boost = !boost">
      <Zap fill="currentColor" />加速
    </button>
    <button class="reset" aria-label="視角回正" title="視角回正 (R)" @click="resetView">
      <Compass />
    </button>
    <div
      class="stick"
      aria-label="移動搖桿"
      @pointerdown.prevent="start"
      @pointermove="drag"
      @lostpointercapture="release"
    >
      <span :style="{ translate: stick.x * 65 + '% ' + stick.y * 65 + '%' }" />
    </div>
    <button
      class="jump"
      aria-label="跳躍"
      @pointerdown.prevent="control.jump = true"
      @click="$event.detail === 0 && (control.jump = true)"
    >
      <ArrowBigUp fill="currentColor" />跳躍
    </button>
    <button v-if="near >= 0" class="visit play" @click="visit">
      <Camera />{{ pins[near].title }}
    </button>
  </template>
</template>
