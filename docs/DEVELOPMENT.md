# 開發文件

全球華文永續報導獎官網改版。內容與資訊架構沿用[原站](https://www.newsaward.org/)，視覺重新設計。介面文字與程式註解一律使用繁體中文。

## 1. 環境與指令

- Node.js 24（見 `.node-version`）
- Astro（靜態輸出）＋原生 CSS，不使用 CSS 框架或 UI 套件
- 套件管理：Cloudflare 建置時使用 pnpm

```bash
pnpm install
pnpm run dev       # 開發預覽 http://localhost:4321
pnpm run build     # 輸出到 dist/
pnpm run preview   # 預覽建置結果
pnpm run sync      # 從原站重新抓取內容（約 2 分鐘）
```

專案同時有 `pnpm-lock.yaml` 與 `package-lock.json`。**新增或升級套件後一定要更新並提交 `pnpm-lock.yaml`**，否則部署時 `pnpm install --frozen-lockfile` 會失敗。

## 2. 目錄結構

```
src/
  data/site.ts        首頁文字、導覽、主視覺、倒數時間
  data/content/       子頁資料（由 sync 產生，不要手改）
  layouts/Base.astro  所有頁面共用：head、導覽列、頁尾、進場動態
  components/         首頁區塊與共用元件
  pages/              路由
  styles/global.css   色彩變數、共用樣式、hover
scripts/sync.mjs      內容同步程式
public/               favicon、標題插圖、robots.txt
```

| 元件 | 用途 |
|---|---|
| `Header` / `Footer` | 全站導覽列與頁尾 |
| `Hero` | 首頁首屏與輪播 |
| `Countdown` / `News` / `Instructions` | 首頁區塊 |
| `PageHead` | 子頁標題區 |
| `SectionTitle` | 區塊標題 |
| `HistoryView` | 歷屆資訊的篩選、表格與圖卡 |
| `Motion` | 進場過渡與標題圓圈動畫 |

## 3. 路由

| 路徑 | 資料來源 |
|---|---|
| `/` | `site.ts` |
| `/activity` | `activity.json` |
| `/news`、`/news/[id]` | `news.json` |
| `/history`、`/history/[屆次]` | `history.json`、`history-<屆次>.json` |
| `/works/[id]` | `works.json` |
| `/media`、`/media/[id]` | `media.json` |
| `/about`、`/faq`、`/privacy` | 同名 JSON |

## 4. 常見修改

- **首頁文字、連結、主視覺**：改 `src/data/site.ts`。
- **開始倒數**：把 `site.ts` 的 `countdown.deadline` 填成 ISO 時間，例如 `'2027-06-01T00:00:00+08:00'`；`null` 代表尚未開始。
- **子頁內容**：在原站更新後執行 `pnpm run sync`。此指令會覆蓋 `src/data/content/`。執行完請看結尾的 `failed` 數量，不是 0 代表有頁面沒抓到。
- **顏色、間距**：改 `global.css` 開頭的 CSS 變數。
- **標題插圖**：`public/title-art.svg`，整體濃淡調整其中 `<g mask="url(#fade)">` 的 `opacity`。

## 5. 樣式與動態

- 斷點：1100px（導覽列收合）、900px、560–767px。
- 元件內的 scoped 樣式優先度高於 `global.css` 的同名選擇器；全站 hover 規則以 `body` 前綴提高優先度。
- 進場與標題圓圈動畫用 Web Animations（`Motion.astro`）；歷屆資訊頁不套用。
- 系統開啟「減少動態效果」時，CSS `animation` 會停用，但 `transition` 與 `Motion.astro` 仍會播放。
- 使用捲動動畫時寫成 `animation-timeline: var(--scroll)`，否則 CSS 壓縮後會失效。

### 已確認的設計決定

沒有新需求就不要改回去。

- 配色輕（白、天空藍、青綠、橘點綴），不用大面積深色
- 首頁大圓弧；子頁圖卡與按鈕小圓角
- 子頁標題區有同心圓弧，漸層上深下淺
- 頁尾全站一致
- 媒體庫整齊排列
- 歷屆資訊版面比照原站；只有外框圓角；動態只有圖片縮放；獎項色沿用原站
- 最新消息 hover 只在圖片框內放大，不加陰影

## 6. 部署

推送到 GitHub `main` 後，Cloudflare Workers Builds 會自動建置部署。

| 設定 | 值 |
|---|---|
| Build command | `pnpm run build` |
| Deploy command | `npx wrangler deploy` |
| 靜態資料夾 | `dist/`（見 `wrangler.jsonc`） |
| 網址 | https://newsaward.flyzero-b6f.workers.dev |

注意事項：

- 建置環境使用 pnpm 9，`pnpm-workspace.yaml` 必須保留 `packages` 欄位，否則安裝失敗（`packages field missing or empty`）。
- 失敗時到 Cloudflare 的 Workers & Pages → newsaward → Deployments 看建置紀錄。

## 7. Commit 訊息

標題一律加前綴，說明用繁體中文。

| 前綴 | 用途 |
|---|---|
| `feat:` | 增加功能 |
| `fix:` | 修改、修正 |
| `style:` | 只改外觀樣式 |
| `docs:` | 改說明文件 |
| `chore:` | 設定、套件等雜項 |

例如：`fix: 修正首頁最新消息 hover 陰影`

## 8. 提交前檢查

1. `pnpm run build` 成功。
2. 瀏覽器看實際畫面，含 390px 寬度沒有橫向溢出。
3. 改路由或連結時，確認站內連結沒有斷鏈，且每頁都有導覽列與頁尾。

## 9. 正式上線前待辦

- [ ] 移除 `Base.astro` 的 `noindex` 與 `public/robots.txt`，否則搜尋引擎找不到官網
- [ ] 圖片改放自有空間（目前引用原站網址），相簿另做縮圖
- [ ] 清掉內文中仍指向原站的連結（首頁、投票頁、PDF）
- [ ] 製作後台、登入與註冊（目前連回原站）
- [ ] 設定自有網域
