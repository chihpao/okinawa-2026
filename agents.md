# 🤖 AI 協作日誌 (Agents Log)

此檔案用於記錄與 AI 協作開發 Okinawa 專案時的特殊規則與除錯日誌。

## 協作規則
- **禁止破壞原生事件**：任何 DOM 結構變更必須透過 Vue 的資料驅動 (Data-Driven) 完成，嚴禁使用 `innerHTML` 覆寫以免造成綁定事件遺失。
- **樣式堅持**：維持目前的 Vanilla CSS 變數架構與設計語彙，除非必要，請勿擅自引入 Tailwind CSS 或其他龐大的 CSS 框架。
- **精準排版**：任何 Grid 或 Flex 排版修改，必須考慮手機端與電腦端的 `gap` 計算，避免橫向滾動軸溢出（跑版）。
- **無亂碼寫入**：寫入檔案時需強制使用 UTF-8 編碼，避免繁體中文變成亂碼。
- **部署目錄規範 (GitHub Pages)**：專案打包輸出目錄已配置為 `docs/`（於 `vite.config.js` 的 `build.outDir` 欄位），GitHub Pages 必須設定為透過 `main` 分支的 `/docs` 資料夾進行託管，切勿改回根目錄 `/` 部署，否則會導致原始碼暴露、JS 模組加載 404 及快取衝突。
- **計時器反應性**：倒數計時模組 (`useCountdown.js`) 必須直接 watch `startDate` 與 `endDate` 等基本型別屬性，並開啟 `{ immediate: true }`，以保證非同步資料同步載入後能即時更新，避免首頁計時器卡在「結束了 0 天」的異常狀態。
- **文檔維護與長期記憶更新**：每次開發、重構、修復 Bug 或功能調整時，必須同步檢視並更新 `README.md`（專案總覽）、`skill.md`（技術架構與經驗）以及 `agents.md`（長期記憶與協作規範），確保經驗與最新狀態持續累積寫入長期記憶。
- **設計一致性 (Design Consistency)**：本專案採用暖色紙紋 (Warm Paper Tone) 設計系統——米色基底 `--paper-1: #F6F1E8`、Playfair Display 標題字、朱紅主色 `--accent: #C0452F`、紙感陰影。**嚴禁使用深色 (dark glass) 風格元素**如 `rgba(30,34,45)` 黑背景或白色文字 `#fff` 為主色，所有新增組件必須使用 `variables.css` 中的 CSS 變數 (`--bg-raised`, `--bg-base`, `--border-light`, `--text-primary` 等)。
- **家族相簿雲端同步**：照片資料儲存於 `tripStore.appData.photos[]` 陣列中，每筆包含 `{ url, caption, author, ts }`，透過 GAS 後端自動雲端同步，家族成員皆可上傳與瀏覽。

## 里程碑
- **v1.0**：Vanilla JS + GAS 雲端同步完成。
- **v2.0**：UI/UX 大改版，導入相機膠捲與流暢動畫。
- **v3.0 (2026-06)**：全面遷移至 Vue 3 + Vite 架構，解決長期存在的按鈕點擊失效 bug，並優化響應式排版。
- **v3.1 (2026-06)**：修復倒數計時器載入反應性 Bug，並將 Vite 打包路徑遷移至 `/docs` 成功解決 GitHub Pages 部署白屏問題。
- **v3.2 (2026-08)**：建立文件同步與長期記憶自動維護機制，確保專案經驗傳承。
- **v4.0 (2026-08)**：升級沖繩相簿牆燈箱 Modal、天氣與緊急自駕指南 Widget、活動圖片預覽與 Emoji 類別 Badge (美食/景點/購物/交通/住宿)，全站 built 通過。
- **v4.1 (2026-08)**：全面重新設計 WeatherWidget / PhotoGalleryModal / EmergencyModal 三組件，統一暖色紙紋風格；PhotoGallery 改為家族共享相簿（所有人可上傳/瀏覽/刪除，資料透過 GAS 雲端同步）。
- **v5.0 (2026-12)**：正式採納並合併 PR #1（`feature/okinawa-family-journal`，commit `4ad914b91d8338569295387d1badd15faa5e3a36`，merge commit `517da61d4ff2430c849d24c0a26be5a174f222fa`）至 `main` 並部署至 GitHub Pages（`https://chihpao.github.io/okinawa-2026/`）。轉型為 Three.js 3D 沖繩互動小島與唯讀家族旅行相簿，移除每日行程、倒數與雲端寫入功能，保留原始 `data.json` 與 `okinawa-data-v5` 舊快取相容性；部署前基準版本為 `dc8432da39ee6479be2c8e3ffa4aa9022c8dc532`。
- **v5.0.1 (2026-12)**：修正 `src/stores/scenery.json` 首里城外部圖片 404 與殘波岬（燈塔）圖文不符問題（皆改用 Wikimedia Commons 有效圖片，並於 `src/stores/trip.js` 做唯讀網址對應與去重）、執行 `npm audit fix` 清除全部 6 項依賴弱點（`0 vulnerabilities`）、於 `vite.config.js` 設定 Rolldown 拆分 `three` chunk（`three-*.js` < 500 kB、`island-*.js` ~10.6 kB）並消除建置警告；同時同步部署 `docs/` 至 Cloudflare Pages 專案 `chihpao-okinawa`（`https://okinawa.chihpao.com/`），使自訂網域與 GitHub Pages 一致。

## 本機工作區入口（2026-12-17）
在 Pao 工作區開發時，先讀取[上層協作規則](../../AGENTS.md)及[專案索引](../../PROJECTS.md)。獨立取得此專案時，仍以本目錄為專案根目錄，不依賴外部文件啟動。


## 2026-12-22 倉庫位置

GitHub 使用 [chihpao/okinawa-2026](https://github.com/chihpao/okinawa-2026)，Pages 路徑為 `/okinawa-2026/`，自訂網域維持 https://okinawa.chihpao.com/ 。

## 島嶼手記閱覽版

本版已移除規劃、倒數與寫入功能，上方舊版開發紀錄中的倒數及上傳規則僅適用於歷史版本。請保留舊版快取與雲端資料，以本機模擬回應驗證，切勿寫入正式 GAS。本版（PR #1）已於 2026-12 正式合併至 `main` 並透過 `/docs` 部署至 GitHub Pages；後續修改請先重建 `docs/` 並執行 `tests/journal.py` 驗證。

## 沖繩小島版

首頁保留四個照片入口與相簿，已移除每日行程。原資料檔保留。測試使用本機模擬回應，請勿寫入正式服務。

## 3D 風獅爺

首頁優先使用 Three.js，僅 WebGL 不可用時顯示插畫。測試需涵蓋鍵盤、雙指移動跳躍及備援相簿。

## 視角及跑步

維護相機時同步測試觸控滑動、指南針回正、加速及地標互動。

## 暖陶土風獅爺

2026-12-29 在 `design/okinawa-terracotta-shisa` 透過 Blender MCP 製作原創角色。保留 `Head` 與四個 `Paw_*` 樞紐名稱與位置，以重用原有步態和控制。調整模型後需確認首頁實際載入 GLB，並測試模型載入失敗時的幾何角色備援。GitHub Pages 與 Cloudflare Pages 共用 `docs/` 成品，可編輯的 Blender 原檔保留在本機。
