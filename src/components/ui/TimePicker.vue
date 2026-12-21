<template>
  <div class="tp">
    <slot
      :open="open"
      :close="close"
      :value="modelValue"
      :active="openState"
    >
      <button type="button" class="tp-trigger" :class="{ active: openState, filled: isFilled }" @click="toggle">
        <span class="tp-trigger-text">{{ triggerText }}</span>
        <svg class="tp-trigger-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
      </button>
    </slot>

    <Teleport to="body">
      <Transition name="tp-sheet">
        <div v-if="openState" class="tp-sheet" @click="close" @touchstart.passive="onOverlayTouch">
          <div class="tp-sheet-card" @click.stop>
            <div class="tp-sheet-handle"></div>
            <div class="tp-sheet-header">
              <button type="button" class="tp-clear" @click="clearValue" v-if="clearable">清除</button>
              <span class="tp-sheet-title">{{ title }}</span>
              <button type="button" class="tp-confirm" @click="confirm">確定</button>
            </div>
            <div class="tp-body">
              <div class="tp-columns">
                <TimePickerColumn
                  :options="hourOptions"
                  v-model="tempHour"
                  @update:model-value="onHourChange"
                />
                <div class="tp-colon">:</div>
                <TimePickerColumn
                  :options="minuteOptions"
                  v-model="tempMinute"
                  @update:model-value="onMinuteChange"
                />
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import TimePickerColumn from './TimePickerColumn.vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  title: { type: String, default: '選擇時間' },
  placeholder: { type: String, default: '--:--' },
  clearable: { type: Boolean, default: true },
  hourLabel: { type: String, default: '時' },
  minuteLabel: { type: String, default: '分' }
})
const emit = defineEmits(['update:modelValue'])

const pad = (n) => String(n).padStart(2, '0')
const hourOptions = [{ value: '', label: '--' }, ...Array.from({ length: 24 }, (_, h) => ({ value: pad(h), label: pad(h) }))]
const minuteOptions = [{ value: '', label: '--' }, ...Array.from({ length: 60 }, (_, m) => ({ value: pad(m), label: pad(m) }))]

const openState = ref(false)
const tempHour = ref('')
const tempMinute = ref('')
let suppressWatch = false

const isFilled = computed(() => !!props.modelValue)
const triggerText = computed(() => props.modelValue || props.placeholder)

function parseValue(val) {
  if (!val || !/^\d{2}:\d{2}$/.test(val)) return { h: '', m: '' }
  return { h: val.slice(0, 2), m: val.slice(3, 5) }
}

function syncFromModel() {
  const { h, m } = parseValue(props.modelValue)
  tempHour.value = h
  tempMinute.value = m
}

function open() {
  syncFromModel()
  openState.value = true
  document.body.style.overflow = 'hidden'
}

function close() {
  openState.value = false
  document.body.style.overflow = ''
}

function toggle() {
  if (openState.value) close()
  else open()
}

function onHourChange(h) {
  tempHour.value = h
}

function onMinuteChange(m) {
  tempMinute.value = m
}

function clearValue() {
  suppressWatch = true
  tempHour.value = ''
  tempMinute.value = ''
  emit('update:modelValue', '')
  close()
  setTimeout(() => { suppressWatch = false }, 50)
}

function confirm() {
  const v = tempHour.value && tempMinute.value ? `${tempHour.value}:${tempMinute.value}` : ''
  suppressWatch = true
  emit('update:modelValue', v)
  close()
  setTimeout(() => { suppressWatch = false }, 50)
}

watch(() => props.modelValue, () => {
  if (!suppressWatch && !openState.value) syncFromModel()
})

function onOverlayTouch() {}
</script>

<style scoped>
.tp { display: block; }

.tp-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  width: 100%;
  padding: 0.75rem 1rem;
  background: var(--bg-deep);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  font-family: var(--font-display);
  font-size: 1.0625rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  color: var(--text-primary);
  transition: border-color 0.22s, box-shadow 0.22s, background 0.22s;
  min-height: 44px;
}
.tp-trigger:hover { background: var(--paper-3); }
.tp-trigger.active {
  background: #fff;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
}
.tp-trigger.filled { font-family: var(--font-display); }
.tp-trigger-text { color: var(--text-primary); }
.tp-trigger:not(.filled) .tp-trigger-text { color: var(--text-muted); font-family: var(--font-body); font-size: var(--fs-body); font-weight: 400; letter-spacing: 0; }
.tp-trigger-icon { color: var(--text-tertiary); flex-shrink: 0; transition: color 0.2s; }
.tp-trigger.active .tp-trigger-icon { color: var(--accent); }

.tp-sheet {
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(26, 25, 22, 0.42);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: stretch;
  justify-content: stretch;
}

.tp-sheet-card {
  width: 100%;
  max-width: 440px;
  margin: auto;
  background: var(--bg-raised);
  display: flex;
  flex-direction: column;
  height: 100%;
  max-height: 100dvh;
  box-shadow: var(--shadow-xl);
}

.tp-sheet-handle {
  display: block;
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--border-strong);
  margin: 8px auto 0;
  flex-shrink: 0;
}

.tp-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.9rem 1.25rem;
  border-bottom: 1px solid var(--border-light);
  flex-shrink: 0;
}
.tp-sheet-title {
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text-primary);
}
.tp-clear {
  font-size: var(--fs-body);
  color: var(--text-tertiary);
  transition: color 0.18s;
  min-height: 36px;
  padding: 0 0.5rem;
}
.tp-clear:hover { color: var(--accent); }
.tp-confirm {
  font-size: var(--fs-body);
  font-weight: 600;
  color: var(--accent);
  transition: color 0.18s, transform 0.18s var(--ease-out-back);
  min-height: 36px;
  padding: 0 0.5rem;
}
.tp-confirm:active { transform: scale(0.94); }
.tp-confirm:hover { color: var(--accent-deep); }

.tp-body {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: stretch;
  padding: 0.5rem 0 1rem;
}
.tp-columns {
  flex: 1;
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 0;
  height: 100%;
}
.tp-colon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 300;
  color: var(--text-muted);
  flex-shrink: 0;
  pointer-events: none;
}

.tp-sheet-enter-active,
.tp-sheet-leave-active {
  transition: opacity 0.3s var(--ease-out);
}
.tp-sheet-enter-active .tp-sheet-card,
.tp-sheet-leave-active .tp-sheet-card {
  transition: transform 0.42s var(--ease-out-expo);
}
.tp-sheet-enter-from,
.tp-sheet-leave-to {
  opacity: 0;
}
.tp-sheet-enter-from .tp-sheet-card,
.tp-sheet-leave-to .tp-sheet-card {
  transform: translateY(100%);
}

@media (min-width: 601px) {
  .tp-sheet { align-items: flex-end; justify-content: center; }
  .tp-sheet-card {
    max-width: 400px;
    height: auto;
    max-height: 480px;
    border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  }
}

@media (min-width: 769px) {
  .tp-sheet { align-items: center; }
  .tp-sheet-card {
    max-width: 380px;
    max-height: 420px;
    border-radius: var(--radius-xl);
    height: auto;
  }
  .tp-sheet-handle { display: none; }
  .tp-sheet-enter-from .tp-sheet-card,
  .tp-sheet-leave-to .tp-sheet-card {
    transform: translateY(24px) scale(0.96);
  }
}

@media (max-width: 600px) {
  .tp-sheet-card { border-radius: 24px 24px 0 0; }
  .tp-body { padding: 0.5rem 0 calc(env(safe-area-inset-bottom, 0px) + 0.75rem); min-height: 280px; }
  .tp-columns { min-height: 280px; }
}
</style>