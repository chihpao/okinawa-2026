# 沖繩小島技術說明

Vue 3、Pinia、Vite。App.vue 在小島與 #album 間切換，GSAP 與 Lenis 僅在允許動態的桌機按需載入。相機座標需配合 public/journal/island.webp 和 pocket.webp 兩種構圖。更換風景順序後請一併檢查四個地標與 tests/journal.py。

Album.vue 分類顯示家族照片、小島風景與景點圖庫，每次載入 12 張。Viewer.vue 使用原生 dialog、VueUse 觸控及放映計時。設計變數位於 src/styles/variables.css。

正式版只讀原 GAS，取得資料失敗時繼續顯示本機內容。先讀 okinawa-journal-v1，再讀舊快取 okinawa-data-v5。仍支援 photos 與 days[].activities[].imageUrl。原始 data.json 保留，無須遷移。請勿直接加入私人照片到公開儲存庫。

## 3D 探索模式

World.vue 管理鍵盤、觸控與 WebGL 失效時的插畫備援。island.js 使用 Three.js 幾何模型、共用材質與實例化場景，卸載時釋放 GPU 資源。新增地標時同步調整場景座標與 App.vue 的照片入口。

暖陶土風獅爺由 Blender 匯出 glTF 2.0 二進位檔。模型使用頂點色表現窯燒色澤，以 `Head` 與四個 `Paw_{L,R}_{Back,Front}` 空物件作為動畫樞紐，Y 軸朝上、正 Z 軸朝前。首頁沿用原有角色位置、奔跑與跳躍控制。GLB 未就緒時保留原幾何角色，離開 3D 畫面時釋放已載入模型的幾何和材質。

## 探索操作

World.vue 使用 Pointer Capture 區分搖桿與轉向觸點。水平滑動繞角色旋轉，垂直控制俯仰。加速鍵為手機切換、桌機 Shift 按住。island.js 僅首次渲染靜態陰影，動態角色使用接觸陰影。

## 部署與驗證規範

- `vite.config.js` 維持 `base: './'` 與 `build.outDir: 'docs'`，透過 Rolldown 將 Three.js 核心、渲染器、glTF 載入器及小島程式拆成個別的延遲載入 chunk。GitHub Pages 由 `main` 分支 `/docs` 託管，切勿改回根目錄。
- 自訂網域 `https://okinawa.chihpao.com/` 由 Cloudflare Pages 專案 `chihpao-okinawa` 託管。正式發布時，重建 `docs/` 後執行 `npx wrangler pages deploy docs --project-name chihpao-okinawa --branch main`。
- 建置後確認 `docs/index.html`、`docs/_headers`、相對路徑動態載入 chunk（`island-*.js`、`gsap-*.js`、`lenis-*.js`）與 `../journal/fredoka.ttf` 字型路徑。
- 本機以 `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort` 搭配 `python tests/journal.py` 驗證 `390×844`、`412×915`、`1440×900` 三尺寸（僅對本機發送請求，並模擬 GAS 唯讀回應）。
- 正式部署後須確認 `https://chihpao.github.io/okinawa-2026/` 的 3D 小島初始化、`#album` 相簿、行動版搖桿與靜態資源無 404。
- 回復部署前版本基準：`dc8432da39ee6479be2c8e3ffa4aa9022c8dc532`（merge commit 為 `517da61d4ff2430c849d24c0a26be5a174f222fa`）。
