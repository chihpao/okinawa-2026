<template>
  <section class="weather-strip">
    <div class="strip-inner">
      <!-- 標題列 -->
      <div class="strip-header">
        <div class="strip-eyebrow">
          <span class="strip-eyebrow-line"></span>
          沖繩 8 月天氣參考
        </div>
        <div class="strip-actions">
          <button class="strip-btn" @click="$emit('open-gallery')">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
            家族相簿
          </button>
          <button class="strip-btn strip-btn-accent" @click="$emit('open-emergency')">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
            緊急指南
          </button>
        </div>
      </div>

      <!-- 天氣列 -->
      <div class="weather-row">
        <div v-for="item in weatherList" :key="item.location" class="wx-card">
          <div class="wx-icon">{{ item.icon }}</div>
          <div class="wx-body">
            <span class="wx-loc">{{ item.location }}</span>
            <span class="wx-spot">{{ item.spot }}</span>
          </div>
          <div class="wx-temp">
            <span class="wx-hi">{{ item.high }}°</span>
            <span class="wx-lo">{{ item.low }}°</span>
          </div>
          <div class="wx-extra">
            <span>💧 {{ item.pop }}%</span>
            <span>UV {{ item.uv }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
defineEmits(['open-emergency', 'open-gallery'])

const weatherList = [
  { location: '那霸', spot: '市區 / 國際通', icon: '☀️', high: 32, low: 27, pop: 20, uv: '極高' },
  { location: '北谷', spot: '美國村 / 日落海灘', icon: '🌤️', high: 31, low: 26, pop: 25, uv: '極高' },
  { location: '本部', spot: '水族館 / 備瀨', icon: '🌦️', high: 31, low: 26, pop: 30, uv: '高' }
]
</script>

<style scoped>
.weather-strip {
  padding: 0 max(1.25rem, calc((100vw - var(--content-w)) / 2));
  margin-top: 1rem;
  animation: fadeUp .7s var(--ease-out-expo) .5s both;
}

.strip-inner {
  background: var(--bg-raised);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-xl);
  padding: 1.35rem 1.5rem 1.25rem;
  box-shadow: var(--shadow-sm);
}

.strip-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: .75rem;
  margin-bottom: 1.15rem;
}

.strip-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: .6rem;
  font-size: var(--fs-caption);
  letter-spacing: .2em;
  text-transform: uppercase;
  color: var(--text-tertiary);
  font-weight: 500;
}

.strip-eyebrow-line {
  width: 20px;
  height: 1px;
  background: var(--border-strong);
  display: inline-block;
}

.strip-actions {
  display: flex;
  gap: .5rem;
}

.strip-btn {
  display: inline-flex;
  align-items: center;
  gap: .35rem;
  font-size: var(--fs-caption);
  font-weight: 500;
  color: var(--text-secondary);
  background: var(--bg-deep);
  border: 1px solid var(--border-light);
  padding: .4rem .85rem;
  border-radius: var(--radius-full);
  transition: all .22s var(--ease-out);
}

.strip-btn:hover {
  background: var(--paper-deep);
  border-color: var(--border-strong);
  color: var(--text-primary);
  transform: translateY(-1px);
}

.strip-btn-accent {
  color: var(--accent);
  border-color: var(--accent-soft);
  background: var(--accent-tint);
}

.strip-btn-accent:hover {
  background: var(--accent-glow);
  border-color: var(--accent);
}

/* 天氣行 */
.weather-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: .75rem;
}

.wx-card {
  display: flex;
  flex-direction: column;
  gap: .3rem;
  background: var(--bg-base);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  padding: .85rem .9rem;
  transition: transform .22s var(--ease-out), box-shadow .22s var(--ease-out);
}

.wx-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.wx-icon {
  font-size: 1.5rem;
  line-height: 1;
}

.wx-body {
  display: flex;
  flex-direction: column;
}

.wx-loc {
  font-size: var(--fs-body);
  font-weight: 600;
  color: var(--text-primary);
}

.wx-spot {
  font-size: var(--fs-micro);
  color: var(--text-tertiary);
}

.wx-temp {
  display: flex;
  align-items: baseline;
  gap: .35rem;
  margin-top: .15rem;
}

.wx-hi {
  font-family: var(--font-display);
  font-size: 1.35rem;
  font-weight: 500;
  color: var(--accent);
  line-height: 1;
}

.wx-lo {
  font-size: var(--fs-caption);
  color: var(--text-tertiary);
}

.wx-extra {
  display: flex;
  gap: .75rem;
  font-size: var(--fs-micro);
  color: var(--text-tertiary);
  border-top: 1px dashed var(--border-light);
  padding-top: .35rem;
  margin-top: .15rem;
}

@media (max-width: 600px) {
  .weather-row {
    grid-template-columns: 1fr;
    gap: .55rem;
  }

  .wx-card {
    flex-direction: row;
    align-items: center;
    gap: .75rem;
    padding: .65rem .85rem;
  }

  .wx-icon {
    font-size: 1.3rem;
    flex-shrink: 0;
  }

  .wx-body {
    flex: 1;
    min-width: 0;
  }

  .wx-temp {
    margin-top: 0;
    flex-shrink: 0;
  }

  .wx-extra {
    display: none;
  }

  .strip-inner {
    padding: 1rem 1.15rem;
    border-radius: var(--radius-md);
  }

  .strip-actions {
    width: 100%;
  }

  .strip-btn {
    flex: 1;
    justify-content: center;
  }
}
</style>
