# 沖繩家族旅行 · 2026

首頁為 Three.js 3D 沖繩小島。操作風獅爺走到燈塔、首里城、摩天輪或鯨鯊旁，點出現的相機按鈕即可查看對應的照片。回憶放映優先播放家族照片。

暖陶土風獅爺由 Blender 建模，網站載入 `src/assets/terracotta-shisa.glb`。本機工作區保留可編輯的 `review/shisa-preview/terracotta-shisa.blend`。啟動開發站後，可從首頁使用桌機版，或在 `/review/shisa-preview/` 體驗 390 px 寬的手機版。

- 電腦使用 WASD 或方向鍵移動、按住 Shift 加速、空白鍵跳躍、拖曳轉視角、R 回正、E 看附近照片。
- 手機按住左下搖桿移動，可同時按右下跳躍。點加速切換跑步，滑動場景旋轉與俯仰，點指南針回正。移動方向跟隨鏡頭。
- 無法使用 WebGL 2 時自動切換到插畫地圖，仍可點相機或開相簿。

- 相簿直達網址使用 `#album`。支援舒適與密集檢視，各分類獨立記錄本次已載入張數。
- 點照片放大，左右滑動或使用方向鍵換圖，Esc 關閉。放映每五秒換圖，可隨時暫停。
- 全站唯讀，已移除每日行程與日期選單。保留原始資料，舊日期連結會回到小島。

## 開發與檢查

使用 Node.js 24 和 npm，在專案根目錄執行 `npm ci` 及 `npm run dev`。開發版只讀本機資料及瀏覽器快取。可用全新瀏覽器設定檔測試，避免混用個人快取。

`npm run build` 會重建 GitHub Pages 使用的 `docs/`。以 `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort` 啟動成品後，先由另一終端執行 `python tests/journal.py`。測試需要 Python Playwright 與 Chromium，可用 `python -m pip install playwright` 和 `python -m playwright install chromium` 準備。測試會攔截所有非本機請求。可將 SHOTS 設為已存在的目錄來儲存截圖。

正式版在開啟頁面及手動更新時向原 Google Apps Script 讀取資料。無法連線時可繼續閱讀本機內容。

## 架構總覽

- 前端與建置：Vue 3、Vite、Pinia、Three.js、GSAP、Lenis、VueUse、Lucide、Vanilla CSS
- 資料來源：Google Apps Script 唯讀 API，保留原始 `data.json` 與 `okinawa-data-v5` 舊快取相容性
- 部署：
  - GitHub Pages：`https://chihpao.github.io/okinawa-2026/`（來源為 `main` 分支 `/docs` 目錄，Vite 設定 `base: './'` 相對路徑）
  - Cloudflare Pages 自訂網域：`https://okinawa.chihpao.com/`（專案 `chihpao-okinawa`，更新 `docs/` 後執行 `npx wrangler pages deploy docs --project-name chihpao-okinawa --branch main` 同步更新）

## 回復部署前版本

3D 小島版合併前的最後一個 `main` commit 為 `dc8432da39ee6479be2c8e3ffa4aa9022c8dc532`（舊版行程規劃工具）。如需回復且不使用 Force Push，可於 `main` 上以 `git revert -m 1 517da61d4ff2430c849d24c0a26be5a174f222fa` 建立還原提交（或從該 commit 還原檔案後重新執行 `npm run build`），再推送至 `origin/main` 觸發 GitHub Pages 重新部署。

## 照片與隱私

小島插畫與部分風景圖是 AI 生成的示意風景。原始海岸照保留於 `public/assets/hero.jpg`。Fredoka 標題字型使用 OFL 授權，授權文件在 `public/journal/Fredoka-LICENSE.txt`。舊版景點配圖沿用外部網址，可用性取決於來源網站。

此儲存庫與 Pages 為公開環境。唯讀介面和 noindex 都不提供存取控制。分享私人照片前，請確認相簿來源和網站的閱覽權限。請勿將私人照片直接提交到公開儲存庫。
