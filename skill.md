# 技術技能 (Technical Skills)

本專案經過架構重構，現採用 Vue 3 + Vite 的現代前端技術棧。

## 1. 雲端資料同步機制 (Pinia + Composable)
- 使用 Google Apps Script REST API 作為後端儲存。
- `useCloudSync.js` 負責封裝同步邏輯，並與 `tripStore` 結合。
- Debounce 機制：編輯或新增資料時，等待短暫時間內無其他操作才發送同步請求。
- 自動輪詢機制：定時發送 GET 請求取得最新資料，並比對 hash 判斷是否需要更新 UI。

## 2. Composables 組合式邏輯模組
- `useCloudSync.js`：發送 GET/POST 到 GAS 後端，並處理解析、防抖與資料寫入。
- `useCountdown.js`：計算距離沖繩之旅開跑的剩餘天、時、分、秒，支援即時響應式更新。
- `useMotion.js`：封裝 Lenis 平滑滾動與 GSAP 頁面視差/微動態淡入效果。
- `useToast.js`：全域通知提示 (Toast Notice) 觸發器。

## 3. 元件化與狀態管理 (Vue SFC & Pinia)
- **Pinia Stores**：
  - `trip.js`：負責行程資料 (Trip/Days/Activities) 的讀取、新增、編輯、刪除、跨日搬移與排序。
  - `ui.js`：負責全局視圖狀態 (View Mode, Active Day 選擇, 導覽列隱藏/顯示)。
- **SFC 組件結構**：
  - `components/home/`：Hero 區塊 (`HeroSection`), 倒數計時卡片 (`DayFrame`), 膠捲亮點展示 (`FilmStrip`), 沖繩天氣與旅遊助手 Widget (`WeatherEmergencyWidget`)。
  - `components/layout/`：頂部列 (`TopBar`), 底部導覽 (`BottomNav`), 返回頂部按鈕 (`BackToTop`)。
  - `components/modals/`：行程編輯/新增彈窗 (`ActivityModal`), 刪除確認框 (`DeleteModal`), 相簿燈箱 Modal (`PhotoGalleryModal`), 緊急自駕指南 Modal (`EmergencyModal`)。
  - `components/schedule/`：每日行程總覽 (`DayView`), 單項活動卡片 (`ActivityCard` 含圖片預覽與 Emoji 類別 Badge)。
  - `components/ui/`：天數切換標籤 (`DayChips`), 翻牌數字動畫 (`FlipNumber`), 全頁載入器 (`PageLoader`), 提示訊息容器 (`ToastContainer`)。

## 4. 行動端體驗最佳化
- **Mobile-first**：以行動裝置優先，再透過 `min-width` 設定大螢幕樣式。
- **膠捲排版**：精準使用 `flex: 1 1 0` 與 `gap` 計算，確保手機與電腦皆完美平分 5 個相機膠捲不跑版。
- **Auto-hide 導覽列**：精準判斷 `scroll delta`，往下捲動隱藏、往上捲動顯示，提升可視範圍。
- **Native Events**：使用 Vue `@click.stop` 完全避免舊版 Vanilla JS `innerHTML` 造成的事件遺失 bug。

## 5. 動畫與視覺
- GSAP + Lenis：提供視差滾動與平滑的頁面捲動體驗。
- CSS 變數：Design Tokens 統一定義於 `variables.css`，方便維護及主題擴充。



## 2026-12-22 倉庫位置

GitHub 使用 [chihpao/okinawa-2026](https://github.com/chihpao/okinawa-2026)，Pages 路徑為 `/okinawa-2026/`，自訂網域維持 https://okinawa.chihpao.com/ 。
