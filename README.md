# 島嶼手記 · 沖繩 2026

一家人的五天四夜。從封面選一天，查看景點、航班時間、備註和地圖。手機可左右滑動篇章，底部導覽可隨時回到首頁、每日行程或旅行相簿。

- 分享特定日期可在網址後加上 `#day-2` 等日期序號，相簿使用 `#album`。
- 點照片可以放大，用左右滑動或方向鍵換圖，按 Esc 關閉。回憶放映每五秒換一張，沒有家族照片時先播放篇章封面。
- 本版供家人唯讀閱覽，已移除行程規劃、倒數、上傳及刪除。家族照片仍從原有資料來源取得。

## 開發與檢查

使用 Node.js 24 和 npm，在專案根目錄執行 `npm ci` 及 `npm run dev`。開發版只讀本機行程及瀏覽器快取。可用全新瀏覽器設定檔測試，避免混用個人快取。

`npm run build` 會重建 GitHub Pages 使用的 `docs/`。以 `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort` 啟動成品後，先由另一終端執行 `python tests/journal.py`。測試需要 Python Playwright 與 Chromium，可用 `python -m pip install playwright` 和 `python -m playwright install chromium` 準備。測試會攔截所有非本機請求。可將 SHOTS 設為已存在的目錄來儲存截圖。

正式版在開啟頁面及手動更新時向原 Google Apps Script 讀取資料。無法連線時可繼續閱讀本機內容。GitHub Pages 仍使用 main 的 /docs，本分支不觸發部署。

## 照片與隱私

封面與五張篇章圖是 AI 生成的示意風景。原始海岸照保留於 `public/assets/hero.jpg`。Allison 手寫字型使用 OFL 授權，授權文件在 `public/journal/OFL.txt`。舊版景點配圖沿用外部網址，可用性取決於來源網站。

此儲存庫與 Pages 為公開環境。唯讀介面和 noindex 都不提供存取控制。分享私人照片前，請確認相簿來源和網站的閱覽權限。請勿將私人照片直接提交到公開儲存庫。
