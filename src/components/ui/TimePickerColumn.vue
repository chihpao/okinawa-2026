<template>
  <div class="tpc" ref="wheelWrap">
    <div
      class="tpc-wheel"
      ref="wheel"
      @scroll.passive="onScroll"
    >
      <div class="tpc-spacer-top"></div>
      <div class="tpc-list">
        <div
          v-for="opt in displayOptions"
          :key="opt.id"
          ref="itemEls"
          class="tpc-item"
          :class="{ empty: opt.value === '' }"
          @click="onItemClick(opt)"
        >{{ opt.label }}</div>
      </div>
      <div class="tpc-spacer-bot"></div>
    </div>
    <div class="tpc-indicator"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'

const props = defineProps({
  options: {
    type: Array,
    required: true,
    validator: (opts) => opts.every((o) => typeof o === 'object' && 'value' in o && 'label' in o)
  },
  modelValue: { type: [String, Number], default: '' },
  itemHeight: { type: Number, default: 44 },
  visibleCount: { type: Number, default: 5 }
})

const emit = defineEmits(['update:modelValue', 'reveal'])

const wheel = ref(null)
const itemEls = ref([])
let scrolling = false
let clearGuard = false
let rafId = null
let resizeObs = null

const displayOptions = props.options

function getDefaultValue() {
  return props.modelValue
}

function scrollToIndex(index, smooth = false) {
  const el = wheel.value
  if (!el) return
  el.style.scrollBehavior = smooth ? 'smooth' : 'auto'
  el.scrollTo({ top: index * props.itemHeight })
  el.style.scrollBehavior = 'smooth'
}

function setupInitialScroll() {
  nextTick(() => {
    const el = wheel.value
    if (!el) return
    const val = getDefaultValue()
    const idx = props.options.findIndex((o) => String(o.value) === String(val))
    if (idx >= 0) {
      scrollToIndex(idx, false)
    }
  })
}

function onScroll() {
  if (scrolling || !wheel.value) return
  scrolling = true
  cancelAnimationFrame(rafId)
  rafId = requestAnimationFrame(() => {
    scrolling = false
    const el = wheel.value
    if (!el) return
    const idx = Math.round(el.scrollTop / props.itemHeight)
    const clamped = Math.max(0, Math.min(idx, props.options.length - 1))
    const target = clamped * props.itemHeight
    if (Math.abs(el.scrollTop - target) > 1) {
      el.scrollTo({ top: target, behavior: 'smooth' })
      return
    }
    select(clamped)
  })
}

function onItemClick(opt) {
  const idx = props.options.indexOf(opt)
  if (idx >= 0) scrollToIndex(idx, true)
}

function select(idx) {
  if (idx < 0 || idx >= props.options.length) return
  const opt = props.options[idx]
  clearGuard = true
  emit('update:modelValue', opt.value)

  if (opt.value === '' && !clearGuard) {
    emit('reveal')
    clearGuard = false
  }
}

watch(() => props.modelValue, (newVal) => {
  const idx = props.options.findIndex((o) => String(o.value) === String(newVal))
  if (idx >= 0) {
    const el = wheel.value
    if (!el) return
    const expected = idx * props.itemHeight
    if (Math.abs(el.scrollTop - expected) > 1) {
      scrollToIndex(idx, false)
    }
  }
})

onMounted(() => {
  setupInitialScroll()
  if (wheel.value && 'ResizeObserver' in window) {
    resizeObs = new ResizeObserver(() => {
      const idx = props.options.findIndex((o) => String(o.value) === String(getDefaultValue()))
      if (idx >= 0) {
        const el = wheel.value
        if (el) el.scrollTop = idx * props.itemHeight
      }
    })
    resizeObs.observe(wheel.value)
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  if (resizeObs) resizeObs.disconnect()
})
</script>

<style scoped>
.tpc {
  position: relative;
  flex: 1;
  height: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.tpc-wheel {
  position: relative;
  height: 100%;
  overflow-y: scroll;
  scroll-snap-type: y mandatory;
  scroll-snap-stop: always;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  width: 100%;
  scroll-behavior: smooth;
}
.tpc-wheel::-webkit-scrollbar { display: none; }
.tpc-spacer-top, .tpc-spacer-bot {
  height: calc((100% - var(--tpc-item-h, 44px)) / 2);
  flex-shrink: 0;
  scroll-snap-align: none;
}
.tpc-list {
  display: flex;
  flex-direction: column;
}
.tpc-item {
  height: var(--tpc-item-h, 44px);
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  color: var(--text-tertiary);
  scroll-snap-align: center;
  user-select: none;
  cursor: pointer;
  transition: color 0.18s, transform 0.18s;
}
.tpc-item:not(.empty) { color: var(--text-secondary); }
.tpc-item.empty { font-size: 0.8125rem; font-family: var(--font-body); letter-spacing: 0.12em; text-transform: uppercase; font-style: normal; font-weight: 500; color: var(--text-muted); }
.tpc-item:hover { color: var(--text-primary); }
.tpc-indicator {
  position: absolute;
  left: 8px;
  right: 8px;
  top: 50%;
  height: var(--tpc-item-h, 44px);
  transform: translateY(-50%);
  border-top: 1px solid var(--border-strong);
  border-bottom: 1px solid var(--border-strong);
  background: var(--accent-soft);
  pointer-events: none;
  border-radius: var(--radius-sm);
  z-index: 0;
}
</style>