# CLAUDE.md

全球華文永續報導獎官網改版。內容與資訊架構沿用 https://www.newsaward.org/ ，視覺重新設計。
調性參考 https://www.aseepsfund.org.tw/ （只參考方向，不照抄）。

溝通、介面文字、程式註解一律使用繁體中文。

## 技術
- Astro（靜態輸出）＋原生 CSS，不使用 CSS 框架或 UI 套件
- RWD：主要斷點 1100px（導覽列收合）、900px、560–767px
- 後台尚未製作。登入、註冊連回原站，先不處理

## 指令
```bash
npm run dev       # http://localhost:4321
npm run build     # 輸出 dist/（約 1,143 頁）
npm run preview
npm run sync      # 從原站重新抓子頁內容（約 2 分鐘，覆蓋 src/data/content/）
```
專案目前同時有 `package-lock.json` 與 `pnpm-lock.yaml`；改用某一套件管理器前先跟使用者確認。

## 結構
- `src/data/site.ts`：首頁文字、導覽、主視覺、倒數時間（`countdown.deadline`，null 表示尚未開始）
- `src/data/content/*.json`：由 `scripts/sync.mjs` 產生，不要手改
- `src/layouts/Base.astro`：導覽列、頁尾、`Motion` 都在這裡；首頁 `<body class="home">`
- `src/components/`：首頁區塊、`PageHead`（子頁標題）、`HistoryView`（歷屆資訊）、`Motion`（進場過渡）
- `src/styles/global.css`：色彩變數、圓角（`--r`、`--r-sm`）、hover、動態
- 路由：`/`、`/activity`、`/news[/id]`、`/history[/屆次]`、`/works/[id]`、`/media[/id]`、`/about`、`/faq`、`/privacy`
- `.backup-v1`～`v3`：改版前的原始碼備份（已列入 .gitignore）

## 使用者已確認的設計決定
改動前先看這裡，沒被要求就不要改回去。
- 配色要輕（白、天空藍、青綠、橘點綴），不要大面積深色
- 首頁維持大圓弧；子頁圖卡與按鈕用小圓角
- 子頁標題區保留同心圓弧；漸層上深下淺
- 頁尾全站一致（波浪上緣、圓形回頂鈕、膠囊捐款鈕）
- 媒體庫用整齊排列（試過拼貼牆，已退回），圓角加大
- 歷屆資訊：版面比照原站；只有卡片與表格外框是圓角；動態只有圖片放大縮小
- 歷屆資訊獎項色沿用原站：首獎 `#ff382c`、優等 `#ff9900`、社會價值 `#74bb00`、人氣 `#2653cc`
- hover 與進場要有過渡效果

## 踩過的坑
- **不要用 `python`**：這台電腦的 `python` 是 Windows 商店空殼，不執行也不一定看得到錯誤。改檔案用 Edit 工具或 Node，且找不到目標時要報錯。
- **CSS 壓縮會弄壞 `animation-timeline`**：會被併進 `animation` 簡寫而整條失效。要寫成 `animation-timeline: var(--scroll)`。
- **使用者電腦開著「減少動態效果」**：CSS `animation` 會被關閉、輪播預設暫停；`transition` 與 `Motion.astro`（Web Animations）仍會播放。
- Scoped 樣式的優先度高於 global 的同名選擇器；全站 hover 規則以 `body` 前綴提高優先度。
- 背景分頁會降低畫面更新頻率，用自動化瀏覽器檢查進場效果時可能延遲觸發。

## Commit 訊息
標題一律加前綴，說明用繁體中文。

| 前綴 | 用途 |
|---|---|
| `feat:` | 增加功能 |
| `fix:` | 修改、修正 |
| `style:` | 只改外觀樣式 |
| `docs:` | 改說明文件 |
| `chore:` | 設定、套件等雜項 |

例如：`fix: 修正首頁最新消息 hover 陰影`

## 驗證
改完跑 `npm run build`，再到瀏覽器看實際畫面（含 390px 寬度有無橫向溢出）。
改路由或連結時，檢查 `dist/` 內站內連結沒有斷鏈，且每頁都有導覽列與頁尾。

## 上線前待辦
- 圖片仍引用原站網址；相簿是原始大圖，需要縮圖
- 內文還有少數指向原站的連結（首頁、投票頁、PDF）
