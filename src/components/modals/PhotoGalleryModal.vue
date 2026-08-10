<template>
  <Teleport to="body">
    <div class="modal-overlay" :class="{ active: isOpen }" @click.self="close" data-lenis-prevent>
      <div class="modal modal-gallery" @click.stop>
        <div class="modal-drag-handle"></div>

        <!-- Header -->
        <div class="gallery-header">
          <div class="gallery-header-left">
            <h3 class="gallery-title">家族旅遊相簿</h3>
            <span class="gallery-count">{{ photos.length }} 張照片</span>
          </div>
          <div class="gallery-header-right">
            <button class="gallery-add-btn" @click="showUploadForm = !showUploadForm" :disabled="isUploading">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              上傳相片
            </button>
            <button class="icon-btn" aria-label="關閉" @click="close" :disabled="isUploading">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        </div>

        <!-- Upload Form -->
        <Transition name="slide">
          <div v-if="showUploadForm" class="upload-panel">
            <div class="upload-form">
              <!-- 原生相片選擇 -->
              <div class="form-group file-upload-group">
                <label class="form-label">選擇相片 *</label>
                <div class="file-select-area" @click="triggerFileInput" :class="{ 'has-file': selectedFile }">
                  <input 
                    type="file" 
                    ref="fileInput" 
                    accept="image/*" 
                    @change="onFileSelected" 
                    style="display: none"
                  />
                  <span v-if="!selectedFile" class="file-placeholder">
                    <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    點擊選擇手機相片
                  </span>
                  <span v-else class="file-name">
                    ✅ 已選擇: {{ selectedFile.name }}
                  </span>
                </div>
              </div>

              <!-- 天數與上傳者 -->
              <div class="form-row">
                <div class="form-group" style="flex:1">
                  <label class="form-label">旅遊天數</label>
                  <select class="form-input" v-model="newPhoto.dayIndex">
                    <option :value="-1">不指定 (一般)</option>
                    <option v-for="(day, idx) in tripStore.days" :key="idx" :value="idx">
                      Day {{ day.dayNumber }} - {{ day.label }}
                    </option>
                  </select>
                </div>
                <div class="form-group" style="flex:1">
                  <label class="form-label">上傳者</label>
                  <input type="text" class="form-input" v-model="newPhoto.author" placeholder="你的名字">
                </div>
              </div>
              
              <!-- 說明 -->
              <div class="form-group">
                <label class="form-label">照片說明（選填）</label>
                <input type="text" class="form-input" v-model="newPhoto.caption" placeholder="這是哪裡的照片？">
              </div>

              <!-- 進度條 -->
              <div v-if="isUploading" class="upload-progress-container">
                <div class="upload-progress-bar">
                  <div class="upload-progress-fill" :style="{ width: uploadProgress + '%' }"></div>
                </div>
                <span class="upload-progress-text">上傳中... {{ uploadProgress }}%</span>
              </div>

              <div class="upload-actions" v-if="!isUploading">
                <button class="btn btn-outline" @click="cancelUpload">取消</button>
                <button class="btn btn-primary" :class="{ active: selectedFile }" @click="submitPhoto">上傳照片</button>
              </div>
            </div>
          </div>
        </Transition>

        <!-- Gallery Grid -->
        <div class="gallery-body">
          <div v-if="photos.length === 0" class="gallery-empty">
            <div class="empty-illust">📷</div>
            <p class="empty-title">目前還沒有照片</p>
            <p class="empty-desc">家族成員都能上傳旅遊照片<br>點擊上方「上傳相片」開始集錦！</p>
          </div>

          <div v-else class="photo-masonry">
            <div
              v-for="(photo, i) in photos"
              :key="i"
              class="photo-tile"
              @click="openLightbox(photo)"
            >
              <div class="tile-img-wrap">
                <img :src="photo.url" :alt="photo.caption || '家族照片'" loading="lazy" @error="onImgError($event)" />
              </div>
              <div class="tile-footer">
                <span class="tile-caption">{{ photo.caption || '家族照片' }}</span>
                <div class="tile-meta">
                  <span class="tile-author" v-if="photo.author">by {{ photo.author }}</span>
                  <span class="tile-day" v-if="photo.dayIndex !== undefined && photo.dayIndex >= 0">
                    Day {{ photo.dayIndex + 1 }}
                  </span>
                </div>
              </div>
              <button class="tile-delete" @click.stop="deletePhoto(i)" title="刪除此照片">
                <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" stroke-width="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Lightbox -->
        <Transition name="lb">
          <div v-if="lightboxPhoto" class="lightbox" @click="lightboxPhoto = null">
            <div class="lightbox-inner" @click.stop>
              <button class="lightbox-close" @click="lightboxPhoto = null">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
              <img :src="lightboxPhoto.url" :alt="lightboxPhoto.caption || ''" />
              <div class="lightbox-info" v-if="lightboxPhoto.caption || lightboxPhoto.author">
                <span class="lb-caption">{{ lightboxPhoto.caption }}</span>
                <span class="lb-author" v-if="lightboxPhoto.author">— {{ lightboxPhoto.author }}</span>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useTripStore } from '../../stores/trip'
import { useToast } from '../../composables/useToast'
import { usePhotoUpload } from '../../composables/usePhotoUpload'

const props = defineProps({ modelValue: { type: Boolean, default: false } })
const emit = defineEmits(['update:modelValue'])
const tripStore = useTripStore()
const { showToast } = useToast()
const { isUploading, uploadProgress, processFile } = usePhotoUpload()

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const showUploadForm = ref(false)
const lightboxPhoto = ref(null)
const fileInput = ref(null)
const selectedFile = ref(null)
const newPhoto = ref({ caption: '', author: '', dayIndex: -1 })

// 從 tripStore.appData 中讀取/寫入 photos 陣列（雲端同步）
const photos = computed(() => {
  const p = tripStore.appData?.photos || []
  return p.slice().sort((a, b) => b.ts - a.ts) // 依上傳時間反排序
})

watch(isOpen, (val) => {
  if (val) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
    lightboxPhoto.value = null
    cancelUpload()
  }
})

function triggerFileInput() {
  fileInput.value?.click()
}

function onFileSelected(event) {
  const file = event.target.files[0]
  if (file) {
    if (!file.type.startsWith('image/')) {
      showToast('請選擇圖片檔案')
      return
    }
    selectedFile.value = file
  }
}

function cancelUpload() {
  showUploadForm.value = false
  selectedFile.value = null
  newPhoto.value = { caption: '', author: '', dayIndex: -1 }
  if (fileInput.value) fileInput.value.value = ''
}

async function submitPhoto() {
  if (!selectedFile.value) {
    showToast('請先選擇相片')
    return
  }

  try {
    const uploadedUrl = await processFile(selectedFile.value)
    
    if (uploadedUrl) {
      if (!tripStore.appData.photos) {
        tripStore.appData.photos = []
      }
      
      tripStore.appData.photos.push({
        url: uploadedUrl,
        caption: newPhoto.value.caption.trim(),
        author: newPhoto.value.author.trim() || '匿名',
        dayIndex: newPhoto.value.dayIndex,
        ts: Date.now()
      })
      
      tripStore.saveData()
      showToast('相片已成功上傳！')
      cancelUpload()
    }
  } catch (error) {
    showToast('上傳失敗，請稍後再試。')
    console.error(error)
  }
}

function deletePhoto(index) {
  if (!tripStore.appData.photos) return
  // 因為畫面上市經過反排序的，所以要找出原本在 appData.photos 的正確 index
  const photoToDelete = photos.value[index]
  const realIndex = tripStore.appData.photos.findIndex(p => p.ts === photoToDelete.ts)
  
  if (realIndex !== -1) {
    tripStore.appData.photos.splice(realIndex, 1)
    tripStore.saveData()
    showToast('已移除相片')
  }
}

function openLightbox(photo) {
  lightboxPhoto.value = photo
}

function onImgError(e) {
  e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="120" fill="%23DDD6C7"><rect width="200" height="120" rx="8"/><text x="100" y="65" text-anchor="middle" fill="%2397928A" font-size="14">圖片載入失敗</text></svg>'
}

function close() {
  if (!isUploading.value) {
    isOpen.value = false
  }
}
</script>

<style scoped>
/* === 繼承既有 modal-overlay 風格 === */
.modal-overlay {
  position: fixed; inset: 0; z-index: 200;
  background: rgba(26,25,22,0.42);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  display: flex; align-items: stretch; justify-content: flex-end;
  opacity: 0; visibility: hidden; pointer-events: none;
  transition: opacity var(--dur-base) var(--ease-out), visibility var(--dur-base);
}
.modal-overlay.active { opacity: 1; visibility: visible; pointer-events: auto; }

.modal-gallery {
  width: 100%; max-width: 520px;
  background: var(--bg-raised);
  display: flex; flex-direction: column;
  transform: translateX(100%);
  transition: transform var(--dur-page) var(--ease-out-expo);
  height: 100%; max-height: 100vh;
  will-change: transform;
}
.modal-overlay.active .modal-gallery { transform: translateX(0); }
.modal-drag-handle { display: none; }

/* Header */
.gallery-header {
  padding: 1.25rem 1.5rem 1rem;
  display: flex; justify-content: space-between; align-items: center;
  border-bottom: 1px solid var(--border-light);
  flex-shrink: 0;
}
.gallery-header-left { display: flex; align-items: baseline; gap: .65rem; }
.gallery-title {
  font-size: 1.125rem; font-weight: 600;
  letter-spacing: -.02em; color: var(--text-primary);
}
.gallery-count {
  font-size: var(--fs-micro); color: var(--text-tertiary);
  letter-spacing: .05em;
}
.gallery-header-right { display: flex; align-items: center; gap: .5rem; }

.gallery-add-btn {
  display: inline-flex; align-items: center; gap: .3rem;
  font-size: var(--fs-caption); font-weight: 500;
  color: var(--accent); background: var(--accent-soft);
  padding: .4rem .85rem; border-radius: var(--radius-full);
  transition: all .22s var(--ease-out);
}
.gallery-add-btn:hover:not(:disabled) { background: var(--accent-glow); transform: translateY(-1px); }
.gallery-add-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.icon-btn {
  width: 34px; height: 34px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: var(--text-secondary);
  transition: background .2s, color .2s, transform .2s var(--ease-out-back);
}
.icon-btn:hover:not(:disabled) { background: var(--bg-deep); color: var(--text-primary); }
.icon-btn:active:not(:disabled) { transform: rotate(90deg); }
.icon-btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* Upload Panel */
.upload-panel {
  padding: 1rem 1.5rem;
  background: var(--bg-deep);
  border-bottom: 1px solid var(--border-light);
  flex-shrink: 0;
}
.upload-form { display: flex; flex-direction: column; gap: .85rem; }
.form-row { display: flex; gap: .75rem; }
.form-group { display: flex; flex-direction: column; gap: .35rem; }
.form-label {
  font-size: var(--fs-micro); font-weight: 500; color: var(--text-tertiary);
  letter-spacing: .12em; text-transform: uppercase;
}
.form-input {
  background: var(--bg-raised); border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  padding: .6rem .85rem; font-size: var(--fs-body); color: var(--text-primary);
  transition: border-color .22s, box-shadow .22s;
}
.form-input::placeholder { color: var(--text-muted); }
.form-input:focus {
  border-color: var(--accent); outline: none;
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.file-select-area {
  background: var(--bg-base);
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-sm);
  padding: 1.5rem;
  text-align: center;
  cursor: pointer;
  transition: all .2s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.file-select-area:hover {
  background: var(--paper-2);
  border-color: var(--accent);
}
.file-select-area.has-file {
  background: var(--accent-soft);
  border: 1px solid var(--accent);
  border-style: solid;
}
.file-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-tertiary);
  font-size: var(--fs-body);
}
.file-name {
  color: var(--accent);
  font-weight: 500;
  font-size: var(--fs-body);
}

.upload-progress-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.5rem;
}
.upload-progress-bar {
  height: 6px;
  background: var(--border-light);
  border-radius: 3px;
  overflow: hidden;
}
.upload-progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 3px;
  transition: width 0.3s ease;
}
.upload-progress-text {
  font-size: var(--fs-micro);
  color: var(--text-secondary);
  text-align: center;
}

.upload-actions { display: flex; gap: .65rem; justify-content: flex-end; }
.btn {
  padding: .55rem 1.2rem; border-radius: var(--radius-full);
  font-weight: 500; font-size: var(--fs-body);
  transition: transform .18s var(--ease-out-back), background .2s, color .2s;
}
.btn:active { transform: scale(0.95); }
.btn-outline { background: transparent; border: 1px solid var(--border-strong); color: var(--text-primary); }
.btn-outline:hover { background: var(--bg-raised); }
.btn-primary { background: var(--text-tertiary); color: #fff; border: none; }
.btn-primary.active { background: var(--accent); }
.btn-primary.active:hover { background: var(--accent-deep); }

/* Gallery Body */
.gallery-body {
  flex: 1; overflow-y: auto; padding: 1.25rem 1.5rem;
  min-height: 0;
  scrollbar-width: thin; scrollbar-color: var(--border-strong) transparent;
}
.gallery-body::-webkit-scrollbar { width: 6px; }
.gallery-body::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 6px; }

.gallery-empty {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  padding: 3.5rem 1rem; text-align: center;
}
.empty-illust { font-size: 3rem; margin-bottom: .75rem; }
.empty-title { font-size: var(--fs-subhead); font-weight: 600; color: var(--text-primary); margin-bottom: .3rem; }
.empty-desc { font-size: var(--fs-caption); color: var(--text-tertiary); line-height: 1.6; }

/* Photo Grid */
.photo-masonry {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: .75rem;
}

.photo-tile {
  background: var(--bg-base);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  overflow: hidden; cursor: pointer;
  position: relative;
  transition: transform .25s var(--ease-out), box-shadow .25s var(--ease-out);
}
.photo-tile:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
}

.tile-img-wrap {
  width: 100%; height: 130px; overflow: hidden;
}
.tile-img-wrap img {
  width: 100%; height: 100%; object-fit: cover;
  transition: transform .3s var(--ease-out);
}
.photo-tile:hover .tile-img-wrap img { transform: scale(1.06); }

.tile-footer {
  padding: .55rem .7rem;
  display: flex; flex-direction: column;
}
.tile-caption {
  font-size: var(--fs-caption); font-weight: 500; color: var(--text-primary);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.tile-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1px;
}
.tile-author {
  font-size: var(--fs-micro); color: var(--text-tertiary);
  font-style: italic; 
}
.tile-day {
  font-size: var(--fs-micro); color: var(--accent);
  background: var(--accent-soft);
  padding: 1px 6px; border-radius: 4px;
}

.tile-delete {
  position: absolute; top: 6px; right: 6px;
  width: 24px; height: 24px; border-radius: 50%;
  background: var(--bg-overlay-strong);
  display: flex; align-items: center; justify-content: center;
  color: var(--text-tertiary); opacity: 0;
  transition: opacity .2s, color .2s, transform .18s var(--ease-out-back);
}
.photo-tile:hover .tile-delete { opacity: 1; }
.tile-delete:hover { color: var(--accent); transform: scale(1.1); }

/* Lightbox */
.lightbox {
  position: fixed; inset: 0; z-index: 300;
  background: rgba(26,25,22,0.82);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  display: flex; align-items: center; justify-content: center;
  padding: 2rem;
}
.lightbox-inner {
  position: relative;
  max-width: 88vw; max-height: 82vh;
  display: flex; flex-direction: column; align-items: center;
}
.lightbox-close {
  position: absolute; top: -44px; right: 0;
  width: 36px; height: 36px; border-radius: 50%;
  background: var(--bg-overlay);
  display: flex; align-items: center; justify-content: center;
  color: var(--text-primary);
  transition: transform .18s var(--ease-out-back);
}
.lightbox-close:hover { transform: scale(1.08); }
.lightbox-inner img {
  max-width: 100%; max-height: 72vh;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-xl);
  object-fit: contain;
}
.lightbox-info {
  margin-top: .85rem; text-align: center;
  display: flex; flex-direction: column; gap: .15rem;
}
.lb-caption { font-size: var(--fs-body); font-weight: 500; color: var(--text-inverse); }
.lb-author { font-size: var(--fs-caption); color: var(--text-muted); font-style: italic; }

/* Transitions */
.slide-enter-active, .slide-leave-active { transition: all .32s var(--ease-out); }
.slide-enter-from, .slide-leave-to { opacity: 0; max-height: 0; padding-top: 0; padding-bottom: 0; overflow: hidden; }
.slide-enter-to, .slide-leave-from { max-height: 400px; }

.lb-enter-active, .lb-leave-active { transition: all .3s var(--ease-out); }
.lb-enter-from, .lb-leave-to { opacity: 0; }
.lb-enter-from .lightbox-inner, .lb-leave-to .lightbox-inner { transform: scale(0.92); }

/* Mobile */
@media (max-width: 600px) {
  .modal-overlay { align-items: stretch; justify-content: stretch; }
  .modal-gallery {
    max-width: 100%; height: 100%; max-height: 100dvh;
    transform: translateY(100%);
    border-radius: 24px 24px 0 0;
    box-shadow: var(--shadow-xl);
  }
  .modal-overlay.active .modal-gallery { transform: translateY(0); }
  .modal-drag-handle {
    display: block; width: 36px; height: 4px; border-radius: 2px;
    background: var(--border-strong); margin: 8px auto 0; flex-shrink: 0;
  }
  .gallery-header { padding-top: .4rem; }
  .gallery-body { padding: 1rem; }
  .photo-masonry { grid-template-columns: repeat(2, 1fr); gap: .6rem; }
  .tile-img-wrap { height: 105px; }
  .form-row { flex-direction: column; gap: .65rem; }
  .upload-panel { padding: .85rem 1rem; }
  .file-select-area { padding: 1rem; }
}
</style>
