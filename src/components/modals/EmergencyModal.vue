<template>
  <Teleport to="body">
    <div class="modal-overlay" :class="{ active: isOpen }" @click.self="close" data-lenis-prevent>
      <div class="modal modal-confirm emergency-sheet" @click.stop>
        <div class="modal-drag-handle"></div>

        <div class="sheet-header">
          <div class="sheet-icon">
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
          </div>
          <h3 class="sheet-title">緊急求助與旅行指南</h3>
          <button class="icon-btn" @click="close" aria-label="關閉">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="sheet-body">
          <!-- 緊急電話 -->
          <section class="info-block">
            <div class="block-label">
              <span class="block-label-line"></span>
              緊急通訊
            </div>
            <div class="contact-list">
              <a href="tel:110" class="contact-row">
                <span class="contact-emoji">🚔</span>
                <div class="contact-text">
                  <span class="contact-name">日本警察報案</span>
                  <span class="contact-num">110</span>
                </div>
                <span class="contact-arrow">→</span>
              </a>
              <a href="tel:119" class="contact-row">
                <span class="contact-emoji">🚑</span>
                <div class="contact-text">
                  <span class="contact-name">救護車 / 火災</span>
                  <span class="contact-num">119</span>
                </div>
                <span class="contact-arrow">→</span>
              </a>
              <a href="tel:+81-98-862-7008" class="contact-row contact-wide">
                <span class="contact-emoji">🏛️</span>
                <div class="contact-text">
                  <span class="contact-name">台北駐日經濟文化代表處 那霸分處</span>
                  <span class="contact-num">+81-98-862-7008</span>
                </div>
                <span class="contact-arrow">→</span>
              </a>
            </div>
          </section>

          <!-- 自駕提醒 -->
          <section class="info-block">
            <div class="block-label">
              <span class="block-label-line"></span>
              沖繩租車自駕提醒
            </div>
            <ul class="tip-list">
              <li><strong>靠左行駛</strong>：方向燈與雨刷位置跟台灣相反，轉彎請特別注意車道。</li>
              <li><strong>必備證件</strong>：隨身攜帶「台灣駕照正本」＋「日文譯本」＋「護照」三件組。</li>
              <li><strong>加油說明</strong>：無鉛汽油請說「レギュラー（Regular）」，加滿請說「満タン（Mantan）」。</li>
              <li><strong>高速公路</strong>：無 ETC 卡者走「一般」車道取券繳現金。</li>
            </ul>
          </section>

          <!-- 實用連結 -->
          <section class="info-block">
            <div class="block-label">
              <span class="block-label-line"></span>
              實用連結
            </div>
            <div class="link-row">
              <a href="https://www.vjw.digital.go.jp/" target="_blank" rel="noopener" class="link-card">
                <span class="link-icon">🌐</span>
                <span class="link-text">Visit Japan Web<br><small>入境填報</small></span>
              </a>
              <a href="https://www.japan.travel/tw/tw/" target="_blank" rel="noopener" class="link-card">
                <span class="link-icon">🏯</span>
                <span class="link-text">日本觀光局<br><small>旅遊資訊</small></span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ modelValue: { type: Boolean, default: false } })
const emit = defineEmits(['update:modelValue'])

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

function close() { isOpen.value = false }
</script>

<style scoped>
.modal-overlay {
  position: fixed; inset: 0; z-index: 200;
  background: rgba(26,25,22,0.42);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  display: flex; align-items: center; justify-content: center;
  opacity: 0; visibility: hidden; pointer-events: none;
  transition: opacity var(--dur-base) var(--ease-out), visibility var(--dur-base);
}
.modal-overlay.active { opacity: 1; visibility: visible; pointer-events: auto; }

.emergency-sheet {
  width: 90%; max-width: 440px;
  background: #fff;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  transform: scale(0.94) translateY(8px);
  transition: transform var(--dur-page) var(--ease-spring);
  max-height: 85vh;
  display: flex; flex-direction: column;
  overflow: hidden;
}
.modal-overlay.active .emergency-sheet { transform: scale(1) translateY(0); }
.modal-drag-handle {
  display: block; width: 32px; height: 4px; border-radius: 2px;
  background: var(--border); margin: .5rem auto 0;
}

/* Header */
.sheet-header {
  padding: 1rem 1.5rem;
  display: flex; align-items: center; gap: .65rem;
  border-bottom: 1px solid var(--border-light);
  flex-shrink: 0;
}
.sheet-icon {
  width: 36px; height: 36px; border-radius: 50%;
  background: var(--accent-tint); color: var(--accent);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.sheet-title {
  flex: 1; font-size: 1.05rem; font-weight: 600;
  letter-spacing: -.01em; color: var(--text-primary);
}
.icon-btn {
  width: 34px; height: 34px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: var(--text-secondary);
  transition: background .2s, color .2s;
}
.icon-btn:hover { background: var(--bg-deep); color: var(--text-primary); }

/* Body */
.sheet-body {
  flex: 1; overflow-y: auto; padding: 1.25rem 1.5rem;
  display: flex; flex-direction: column; gap: 1.5rem;
  scrollbar-width: thin; scrollbar-color: var(--border-strong) transparent;
}

.info-block {}
.block-label {
  display: inline-flex; align-items: center; gap: .55rem;
  font-size: var(--fs-micro); font-weight: 500;
  letter-spacing: .2em; text-transform: uppercase;
  color: var(--text-tertiary);
  margin-bottom: .75rem;
}
.block-label-line {
  width: 16px; height: 1px; background: var(--border-strong);
  display: inline-block;
}

/* 聯絡卡 */
.contact-list { display: flex; flex-direction: column; gap: .5rem; }
.contact-row {
  display: flex; align-items: center; gap: .75rem;
  background: var(--bg-base); border: 1px solid var(--border-light);
  border-radius: var(--radius-sm); padding: .7rem .9rem;
  text-decoration: none;
  transition: all .22s var(--ease-out);
}
.contact-row:hover {
  background: var(--paper-deep);
  border-color: var(--border-strong);
  transform: translateX(3px);
}
.contact-emoji { font-size: 1.3rem; flex-shrink: 0; }
.contact-text { flex: 1; display: flex; flex-direction: column; }
.contact-name { font-size: var(--fs-caption); color: var(--text-tertiary); }
.contact-num { font-size: var(--fs-body); font-weight: 600; color: var(--text-primary); }
.contact-arrow { font-size: var(--fs-caption); color: var(--text-muted); }

/* 提醒列表 */
.tip-list {
  margin: 0; padding-left: 1.15rem;
  color: var(--text-secondary);
  font-size: var(--fs-body); line-height: 1.7;
}
.tip-list li { margin-bottom: .35rem; }
.tip-list strong { color: var(--accent); font-weight: 600; }

/* 連結卡 */
.link-row { display: flex; gap: .65rem; }
.link-card {
  flex: 1;
  display: flex; align-items: center; gap: .6rem;
  background: var(--bg-base); border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  padding: .75rem .9rem;
  text-decoration: none; color: var(--text-primary);
  transition: all .22s var(--ease-out);
}
.link-card:hover {
  background: var(--paper-deep);
  border-color: var(--border-strong);
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}
.link-icon { font-size: 1.4rem; }
.link-text { font-size: var(--fs-caption); font-weight: 500; line-height: 1.4; }
.link-text small { font-weight: 400; color: var(--text-tertiary); }

/* Mobile */
@media (max-width: 600px) {
  .modal-overlay { align-items: flex-end; }
  .emergency-sheet {
    width: 100%; max-width: 100%;
    border-radius: 22px 22px 0 0;
    max-height: 90vh;
    transform: translateY(100%);
    transition: transform var(--dur-page) var(--ease-out-expo);
  }
  .modal-overlay.active .emergency-sheet { transform: translateY(0); }
  .sheet-body { padding: 1rem 1.25rem 2rem; }
  .link-row { flex-direction: column; }
}
</style>
