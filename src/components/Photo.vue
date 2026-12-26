<script setup>
import { ref, watch } from 'vue'
const props = defineProps({ photo: Object, large: Boolean })
const state = ref('loading')
watch(
  () => props.photo.url,
  () => (state.value = 'loading'),
)
</script>
<template>
  <span class="photo">
    <img
      :key="photo.url"
      :src="photo.url"
      :alt="photo.caption || '旅途照片'"
      :loading="large ? 'eager' : 'lazy'"
      decoding="async"
      referrerpolicy="no-referrer"
      @load="state = 'ready'"
      @error="state = 'error'"
    />
    <span v-if="state !== 'ready'" role="status">{{
      state === 'error' ? '照片無法載入' : '載入中…'
    }}</span>
  </span>
</template>
