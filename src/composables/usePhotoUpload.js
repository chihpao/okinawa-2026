import { ref } from 'vue'

// 為了方便測試，這裡提供一組公用的預設 Imgur Client ID 作為 fallback
// 使用者可在環境變數 VITE_IMGUR_CLIENT_ID 替換成自己的
const IMGUR_CLIENT_ID = import.meta.env.VITE_IMGUR_CLIENT_ID || 'c4ecfceed20ec3a'

export function usePhotoUpload() {
  const isUploading = ref(false)
  const uploadProgress = ref(0)

  /**
   * 壓縮圖片並轉為 Blob
   */
  async function compressImage(file, maxDim = 1200, quality = 0.75) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onerror = () => reject(new Error('讀取檔案失敗'))
      reader.onload = (e) => {
        const img = new Image()
        img.onerror = () => reject(new Error('圖片解析失敗'))
        img.onload = () => {
          let w = img.width
          let h = img.height

          // 等比縮放
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round(h * (maxDim / w))
              w = maxDim
            } else {
              w = Math.round(w * (maxDim / h))
              h = maxDim
            }
          }

          const canvas = document.createElement('canvas')
          canvas.width = w
          canvas.height = h
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, w, h)

          canvas.toBlob((blob) => {
            if (blob) {
              resolve(blob)
            } else {
              reject(new Error('圖片壓縮失敗'))
            }
          }, 'image/jpeg', quality)
        }
        img.src = e.target.result
      }
      reader.readAsDataURL(file)
    })
  }

  /**
   * 處理上傳流程：壓縮圖片並透過 Imgur API 匿名上傳
   */
  async function processFile(file) {
    if (!file) return null

    isUploading.value = true
    uploadProgress.value = 10
    try {
      // 1. 壓縮
      const blob = await compressImage(file)
      uploadProgress.value = 40

      // 2. 準備上傳到 Imgur
      const formData = new FormData()
      formData.append('image', blob, 'okinawa-photo.jpg')

      // 使用原生 fetch 無法輕易取得上傳進度，我們直接給 80% 作為過渡
      uploadProgress.value = 80

      const response = await fetch('https://api.imgur.com/3/image', {
        method: 'POST',
        headers: {
          'Authorization': `Client-ID ${IMGUR_CLIENT_ID}`
        },
        body: formData
      })

      if (!response.ok) {
        throw new Error(`上傳失敗 (${response.status})`)
      }

      const data = await response.json()
      if (data.success && data.data && data.data.link) {
        uploadProgress.value = 100
        return data.data.link // 回傳 Imgur 圖片網址
      } else {
        throw new Error('API 回傳格式錯誤')
      }
    } catch (err) {
      console.error('Imgur 上傳錯誤:', err)
      throw err
    } finally {
      setTimeout(() => {
        isUploading.value = false
        uploadProgress.value = 0
      }, 500)
    }
  }

  return { isUploading, uploadProgress, processFile }
}
