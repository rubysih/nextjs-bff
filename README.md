# Next BFF Shop

Next.js 16 App Router + BFF 架構電商練習站。完整實作了 SSR/ISR、多 API 聚合、敏感欄位過濾、httpOnly cookie auth、tag-based revalidation 與標準化錯誤等核心觀念。

完整背景請見 [`docs/plan.md`](./docs/plan.md)，逐 Phase 任務清單請見 [`docs/TASKS.md`](./docs/TASKS.md)。

## 快速開始

```bash
npm install
cp .env.local .env.local  # 已預設好開發用 secret，可直接使用
npm run dev
```

打開 <http://localhost:3000> 即可瀏覽。

主要指令：

| 指令 | 用途 |
| --- | --- |
| `npm run dev` | 啟動 dev server |
| `npm run build` | production build |
| `npm run start` | 啟動 production server（需先 build） |
| `npm run lint` | ESLint |
| `npm run test` | Vitest 跑 mapper / filter / errors 單元測試 |

## 架構

```
[Browser]
    │  GET /products/wireless-mouse
    ▼
[Server Component: app/(shop)/products/[slug]/page.tsx]
    │  await getProductDetail(slug)
    ▼
[BFF Aggregator: lib/bff/aggregators/product-detail.ts]
    │  Promise.allSettled([
    │    /api/mock/products/[slug],
    │    /api/mock/products/[slug]/inventory,
    │    /api/mock/products/[slug]/reviews,
    │    /api/mock/products/[slug]/recommendations,
    │    /api/mock/products/[slug]/favorite      ← 用 httpOnly cookie 認證
    │  ])
    ▼
[BFF Client: lib/bff/client.ts]
    │  - bffFetch / bffFetchAuthed
    │  - traceId、Authorization、next.tags / revalidate
    │  - 統一錯誤標準化（AppError envelope）
    ▼
[Mock Backend: app/api/mock/*]  ← 由 mocks/handlers/* 提供髒資料（snake_case + 巢狀 + 敏感欄位）
    ▼
[BFF Filter + Mapper]
    │  filterProduct → 白名單欄位
    │  mapProduct → camelCase / Date / 巢狀展平
    ▼
[Server Component renders clean HTML]
```

關鍵檔案：

- [`lib/bff/client.ts`](./lib/bff/client.ts) — fetch 單一入口，含 cache、auth、錯誤
- [`lib/bff/aggregators/product-detail.ts`](./lib/bff/aggregators/product-detail.ts) — 5 API 平行聚合
- [`lib/bff/filters/product.ts`](./lib/bff/filters/product.ts) — 敏感欄位白名單（安全紅線）
- [`lib/bff/mappers/product.ts`](./lib/bff/mappers/product.ts) — 髒資料 → domain model
- [`lib/bff/errors.ts`](./lib/bff/errors.ts) — `AppError` + envelope
- [`app/api/revalidate/route.ts`](./app/api/revalidate/route.ts) — on-demand revalidate webhook

## 痛點與驗證

| 痛點 | 解法 | 驗證方式 |
| --- | --- | --- |
| 純 CSR 商品頁 SEO 死亡 | 商品頁 ISR + JSON-LD | 商品詳情頁 view-source 看得到完整 HTML + `<script type="application/ld+json">` |
| 前後端資料格式不一致 | BFF mapper（snake_case → camelCase / Date） | Network 看 RSC payload 全是 camelCase |
| 商品詳情頁瀑布請求 | `Promise.allSettled` 聚合 5 API | DevTools Network 只看到 1 個 RSC，沒有 5 個 mock 呼叫從瀏覽器發出 |
| 敏感欄位外洩 | 白名單 filter | `npm run build` 後 `Get-ChildItem .next/static -Include *.js,*.json -Recurse \| Select-String 'supplier_id\|"cost"\|"margin"\|JWT_SECRET'` 結果為 0 |
| Token 外洩 | httpOnly cookie + 只在 server 端 sign/verify | DevTools console `document.cookie` 看不到 token |
| Cache 各自為政 | `next: { revalidate, tags }` + `revalidateTag` | 首頁 demo 區塊可手動觸發 revalidate；商品詳情下次 visit 即刻看到新內容 |
| 錯誤格式百百種 | `AppError` envelope `{ code, message, fields?, traceId }` + 統一 `error.tsx` | 結帳必觸發 `OUT_OF_STOCK`，UI 顯示帶 traceId 的標準錯誤畫面 |

## Demo 帳號

Login 表單會預填 seed 中第一位 user 的 email。密碼一律為 `password`（mock）。

## 渲染策略對照

執行 `npm run build` 後可看到：

| 路由 | 類型 | 備註 |
| --- | --- | --- |
| `/`、`/about`、`/cart` | `○` Static / CSR | 純前端 |
| `/products` | `ƒ` Dynamic | 因 `searchParams`（分頁）opt-in 動態；下層 fetch 仍 cache 1hr |
| `/products/[slug]` | `●` SSG / ISR | `revalidate: 3600` + on-demand revalidate via tag |
| `/checkout` | `ƒ` `force-dynamic` | 個人化、不可 cache |
| `/login`、`/orders`、`/profile` | `ƒ` Dynamic | 使用 `cookies()` |
| `/api/...` | `ƒ` Dynamic | Route handlers |

## 限制與取捨

- **沒有用 MSW** — Next 16 + MSW SSR 整合複雜（見 [`docs/TASKS.md`](./docs/TASKS.md) 結尾的退守方案）。改用 Route Handlers 作 mock backend，邏輯仍放在 `mocks/handlers/*`，要切回 MSW 也容易。
- **`generateStaticParams` 目前回空陣列** — build 階段沒有可達的 mock backend；改為 on-demand ISR，第一次請求生成後寫入快取。
- **沒接真實 DB / 金流 / IdP / i18n** — 專注在 BFF 軸線。

## 測試覆蓋

`npm run test` 涵蓋 BFF 三大承重模組：

- `tests/errors.test.ts` — AppError envelope、`normalizeUpstreamError` 對各種髒錯誤形狀的吸收
- `tests/product-filter.test.ts` — 敏感欄位白名單；未來新增的後端欄位不會自動洩漏
- `tests/product-mapper.test.ts` — snake_case → camelCase、巢狀庫存展平、ISO 字串 → Date
