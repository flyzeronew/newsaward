# 全球華文永續報導獎｜首頁改版

Astro + 原生 CSS，支援 RWD。

```bash
npm install
npm run dev      # 開發預覽 http://localhost:4321
npm run build    # 輸出靜態檔到 dist/
```

## 頁面
`/`、`/activity`、`/news`、`/news/[id]`、`/history`、`/history/[屆次]`、`/works/[id]`、`/media`、`/media/[id]`、`/about`、`/faq`、`/privacy`、404

## 結構
- `src/data/site.ts`：首頁文字、連結、主視覺、倒數時間
- `src/data/content/`：子頁內容（由 `npm run sync` 產生，手動修改會被覆蓋）
- `scripts/sync.mjs`：從原站同步內容
- `src/components/`、`src/styles/global.css`

## 上線前注意
- 圖片直接引用原站網址；相簿為原始大圖，建議另製縮圖。
- 登入、註冊連到原站（新後台尚未製作）。

## 開發文件
詳見 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。
