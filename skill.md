# 島嶼手記技術說明

## 閱讀流程

Vue 3 搭配 Pinia。App.vue 使用網址片段切換頁面，讓 GitHub Pages 子路徑支援日期和相簿直達。DayView 只排序活動副本，Album 和 Viewer 共用照片格式。原生 dialog 管理焦點和 Escape，VueUse 處理觸控及放映計時。桌機精細指標且允許動態時才載入本機 GSAP、Lenis。

## 相容性

- data.json 為本機行程，scenery.json 依活動 id 保留舊版配圖。雲端資料沿用 trip、days[].activities[] 與 photos[]，照片支援 url、caption、author、ts、從零開始的 dayIndex。-1 為不指定日期。
- useCloudSync.js 僅讀取資料，優先讀 okinawa-journal-v1，其次讀舊版 okinawa-data-v5，再使用內建行程。正式版 GET 驗證成功後只更新新版快取。無需遷移，舊資料與原始照片不變。
- 替換示意封面時保留 public/journal 的 coast.webp、mobile.webp 及 day1.webp 至 day5.webp 檔名，並同步更新圖說、替代文字與示意圖註記。私人照片須另行確認授權與存取控制。
- 沿用暖紙色、海洋色與朱紅色系。設計變數位於 src/styles/variables.css，窄螢幕底部導覽預留安全區。
