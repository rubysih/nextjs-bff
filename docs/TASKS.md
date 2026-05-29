# 實作任務清單

依 [PLAN.md](./PLAN.md) 的 Phase 拆解。每個任務都附「驗收」，做完打勾再進下一個。原則：
- 一次只開一個 Phase
- 不要「順便重構」，等 Phase 結束有完整 demo 再回頭
- 每個 Phase 結束都 `git commit`，方便回滾

> 圖示：✅ 已完成 ｜ ☐ 待做 ｜ ⭐ 關鍵承重任務

---

## Phase 1 — 基礎建置

### 1.1 專案 scaffold（已完成）
- [x] ✅ `create-next-app` 初始化（TS / Tailwind v4 / App Router / ESLint / Turbopack）
- [x] ✅ Dev server 可在 `localhost:3000` 啟動

### 1.2 加入 shadcn/ui
- [ ] 跑 `npx shadcn@latest init`（選擇 Default style、CSS variables、`@/` alias）
- [ ] 加入起手必備元件：`npx shadcn@latest add button card input sheet skeleton`
- [ ] 驗收：`components/ui/` 出現上述元件、`app/globals.css` 有 shadcn 注入的 CSS variables

### 1.3 建立基礎目錄骨架
- [ ] 建 `lib/`、`lib/bff/`、`lib/domain/`、`lib/utils/`
- [ ] 建 `mocks/`、`mocks/handlers/`、`mocks/data/`
- [ ] 建 `components/layout/`、`components/product/`、`components/cart/`
- [ ] 建 `types/`
- [ ] 每個空資料夾放 `.gitkeep`
- [ ] 驗收：`git status` 看得到所有資料夾追蹤中

### 1.4 字型與根 layout
- [ ] `app/layout.tsx` 用 `next/font/google` 載入 Inter（或 Noto Sans TC）
- [ ] 加上 `<html lang="zh-Hant">`
- [ ] 設定全域 metadata（title template、description）
- [ ] 驗收：首頁 view-source 看得到 font preload、`<html lang="zh-Hant">`

### 1.5 Header / Footer / Layout shell
- [ ] `components/layout/Header.tsx`：Logo + nav 連到 `/products`、`/cart`、`/orders`、`/login`
- [ ] `components/layout/Footer.tsx`：簡單版權字
- [ ] 把 Header/Footer 放進 `app/layout.tsx`
- [ ] 驗收：每個頁面都有一致的 Header/Footer

### 1.6 建立 Route Groups 與所有 stub 頁面
建這些頁面（內容先放 `<h1>{頁名}</h1>`）：

- [ ] `app/(marketing)/page.tsx` — 首頁 `/`
- [ ] `app/(marketing)/about/page.tsx` — `/about`
- [ ] `app/(shop)/products/page.tsx` — `/products`
- [ ] `app/(shop)/products/[slug]/page.tsx` — `/products/[slug]`
- [ ] `app/(shop)/cart/page.tsx` — `/cart`
- [ ] `app/(shop)/checkout/page.tsx` — `/checkout`
- [ ] `app/(account)/orders/page.tsx` — `/orders`
- [ ] `app/(account)/profile/page.tsx` — `/profile`
- [ ] `app/login/page.tsx` — `/login`（不在 account group，避免 layout 把自己擋掉）
- [ ] 驗收：Header 上每個 nav link 都點得進去、URL 對得上

### 1.7 Phase 1 收尾
- [ ] `npm run lint` 過
- [ ] `npm run build` 過
- [ ] git commit: `feat(phase-1): scaffold routes and layout shell`

---

## Phase 2 — Mock 後端（MSW + faker）

### 2.1 安裝依賴
- [ ] `npm i -D msw @faker-js/faker`
- [ ] `npx msw init public/ --save`（產生 `public/mockServiceWorker.js`）
- [ ] 驗收：`public/mockServiceWorker.js` 存在；`package.json` 有 `"msw": { "workerDirectory": ["public"] }`

### 2.2 定義原始 API 型別（snake_case）
- [ ] `types/api.ts`：定義 `RawProduct`, `RawInventory`, `RawReview`, `RawUser`, `RawOrder`
  - 刻意 snake_case
  - 刻意巢狀（`inventory.warehouses[]`、`pricing.tiers[]`）
  - 含敏感欄位（`cost`, `margin`, `supplier_id`, `internal_notes`）
- [ ] 驗收：型別檔可被 import，沒有 TS 錯

### 2.3 ⭐ 假資料 seed
- [ ] `mocks/data/seed.ts`：用 `faker.seed(42)` 固定 seed
  - 產 200 個 `RawProduct`（含上述髒欄位）
  - 產 50 個 `RawUser`
  - 產 500 筆 `RawOrder`
  - 產 2000 則 `RawReview`
- [ ] 驗收：呼叫 `getSeed()` 兩次拿到完全一樣的資料

### 2.4 ⭐ MSW handlers
建這些 handler，每個都從 seed 撈資料：

- [ ] `mocks/handlers/products.ts` — `GET /api/mock/products`（含分頁 `meta: { total, page, page_size }`）、`GET /api/mock/products/:slug`
- [ ] `mocks/handlers/inventory.ts` — `GET /api/mock/inventory/:productId`
- [ ] `mocks/handlers/reviews.ts` — `GET /api/mock/products/:productId/reviews`
- [ ] `mocks/handlers/recommendations.ts` — `GET /api/mock/products/:productId/recommendations`
- [ ] `mocks/handlers/auth.ts` — `POST /api/mock/auth/login`、`GET /api/mock/me`
- [ ] `mocks/handlers/index.ts`：彙整 export `handlers`
- [ ] 驗收：每個 handler 都回 snake_case + 巢狀格式

### 2.5 隨機錯誤注入（可選但建議）
- [ ] 在 handlers 加 `if (Math.random() < 0.05) return HttpResponse.json({ error: '...' }, { status: 500 })`
- [ ] 用 `NEXT_PUBLIC_MOCK_ERROR_RATE` env var 控制機率（dev 5%、預設 0%）
- [ ] 驗收：重複呼叫同 endpoint 偶爾出 500

### 2.6 ⭐ MSW 啟動（browser + SSR）
- [ ] `mocks/browser.ts`：`setupWorker(...handlers)`
- [ ] `mocks/server.ts`：`setupServer(...handlers)`（給 Node SSR 用）
- [ ] `instrumentation.ts`（專案根目錄）：依 `NEXT_RUNTIME` 啟動 server 或 browser
- [ ] `app/MswProvider.tsx`（'use client'）：用 dynamic import 在 client 啟 worker
- [ ] 在 `app/layout.tsx` 條件渲染 `<MswProvider />`（`process.env.NEXT_PUBLIC_API_MOCKING === 'enabled'`）
- [ ] 建 `.env.local`：`NEXT_PUBLIC_API_MOCKING=enabled`
- [ ] 驗收：
  - Browser DevTools console 看到 `[MSW] Mocking enabled`
  - 在 Server Component 用 `fetch('http://localhost:3000/api/mock/products')` 也能拿到 mock 資料

### 2.7 Phase 2 收尾
- [ ] curl `http://localhost:3000/api/mock/products?page=1` 拿到 snake_case JSON
- [ ] git commit: `feat(phase-2): MSW mock backend with faker seed`

> ⚠️ MSW 在 Next.js 15+ SSR 整合有坑。卡住時退而求其次：把 `mocks/handlers/*` 直接接到 `app/api/_mock/*/route.ts` 當真的 Route Handler，前進到 Phase 3 不影響後續。

---

## Phase 3 — BFF 層核心

### 3.1 ⭐ Domain 型別
- [ ] `lib/domain/product.ts`：定義乾淨 `Product`、`ProductListItem`、`Money` 型別（camelCase、`Date` 物件、扁平的 `totalStock` 而非巢狀）
- [ ] 驗收：型別只放「前端要的欄位」，不含 `cost`/`margin`

### 3.2 ⭐ 錯誤標準化
- [ ] `lib/bff/errors.ts`：
  - `AppError` class（屬性：`code`, `message`, `status`, `fields?`, `traceId`, `cause?`）
  - `toEnvelope(err: AppError)` → `{ code, message, fields?, traceId }`
  - 常見錯誤碼 enum：`UNAUTHORIZED`, `NOT_FOUND`, `VALIDATION`, `UPSTREAM`, `UNKNOWN`
- [ ] 驗收：寫個小測試 `new AppError({ code: 'NOT_FOUND', ... }).toEnvelope()` 形狀正確

### 3.3 ⭐ Fetch wrapper（BFF client 的承重牆）
- [ ] `lib/bff/client.ts`：`async function bffFetch<T>(url, options)`
  - 從 `cookies()` 取 token attach `Authorization: Bearer ...`
  - 接 `{ next: { revalidate, tags }, cache }` 給 Next 用
  - 偵測非 2xx：嘗試 parse 各種錯誤形狀，包成 `AppError`
  - 產生 `traceId`（用 `crypto.randomUUID()`）放進 log + error
- [ ] 驗收：故意打不存在的 endpoint → 拿到帶 traceId 的 `AppError`

### 3.4 ⭐ Mapper
- [ ] `lib/bff/mappers/product.ts`：
  - `mapProduct(raw: RawProduct): Product`
  - snake_case → camelCase
  - ISO 日期 → `Date`
  - 巢狀 `inventory.warehouses[]` 展平為 `totalStock`（sum of stock）
- [ ] 驗收：給一個含敏感欄位的 raw 物件、輸出的 `Product` 完全乾淨

### 3.5 ⭐ Sensitive filter（白名單）
- [ ] `lib/bff/filters/product.ts`：
  - `filterProduct(raw)` 只取明確列名的欄位（白名單比黑名單安全）
  - 列出來的欄位：`id`, `slug`, `name`, `description`, `price`, `images`, `category`, `inventory`, `created_at`, `updated_at`
  - 不要的：`cost`, `margin`, `supplier_id`, `internal_notes`
- [ ] 驗收：filter 後物件用 `'cost' in obj` 為 `false`

### 3.6 接通 `/products` 列表頁
- [ ] `lib/bff/services/products.ts`：`getProducts({ page })` 流程 = fetch → filter → map → 包成 domain 型別
- [ ] `components/product/ProductCard.tsx`：吃 `ProductListItem`，顯示圖、名、價
- [ ] `app/(shop)/products/page.tsx`：Server Component await `getProducts()`，渲染 ProductCard grid
- [ ] 加 `loading.tsx`（用 shadcn skeleton）
- [ ] 加 `error.tsx`（顯示 `AppError` envelope）
- [ ] 驗收：
  - 畫面看到 20 個商品卡
  - Network 找不到 `cost` 或 `product_id` 字串
  - 故意把 mock error rate 調到 100% → 看到 error.tsx

### 3.7 Phase 3 收尾
- [ ] git commit: `feat(phase-3): BFF client, mappers, filters wired to /products`

---

## Phase 4 — 多 API 聚合 + 渲染策略

### 4.1 ⭐ Aggregator（多 API 聚合）
- [ ] `lib/bff/aggregators/product-detail.ts`：
  - `Promise.all([fetchProduct, fetchInventory, fetchReviews(limit:5), fetchRecommendations, fetchFavoriteStatus])`
  - 合併成單一 `ProductDetail` domain 型別
  - 任一支失敗 → 拋 `AppError(UPSTREAM, traceId, cause: ...)`，其餘照常
- [ ] 驗收：DevTools Network 在商品詳情頁只看到「1 個」request（瀏覽器只看到 RSC payload，不是 5 個 mock API）

### 4.2 商品詳情頁
- [ ] `app/(shop)/products/[slug]/page.tsx`：
  - Server Component `await getProductDetail(slug)`
  - 渲染商品圖、名、價、規格、庫存、評論前 5 則、推薦商品
- [ ] `app/(shop)/products/[slug]/loading.tsx`
- [ ] `app/(shop)/products/[slug]/error.tsx`

### 4.3 ⭐ ISR 與預生成
- [ ] `generateStaticParams`：從 seed 撈「熱門 50 個 slug」預生成
- [ ] `fetch` 帶 `next: { revalidate: 3600, tags: [`product:${slug}`] }`
- [ ] 驗收：`npm run build` 後路由報表顯示這條路由是 `●`（SSG）或 `◐`（ISR）

### 4.4 SEO meta + JSON-LD
- [ ] `generateMetadata`：動態 title、description、OG image（先用商品主圖）
- [ ] 注入 Product JSON-LD（structured data）：`@context: "https://schema.org"`, `@type: "Product"`, name/image/offers
- [ ] 驗收：view-source 看得到 `<script type="application/ld+json">`

### 4.5 其他路由的渲染策略
- [ ] `app/(marketing)/page.tsx`、`app/(marketing)/about/page.tsx`：確認是 SSG（沒有 dynamic API、沒有 cookies()）
- [ ] `app/(shop)/checkout/page.tsx`：加 `export const dynamic = 'force-dynamic'`
- [ ] `app/(shop)/cart/page.tsx`：改成 `'use client'`，先放 placeholder
- [ ] 驗收：`npm run build` 路由報表，每條路由的圖示符合 PLAN 4.3 的表

### 4.6 Phase 4 收尾
- [ ] git commit: `feat(phase-4): product detail with ISR + JSON-LD + aggregator`

---

## Phase 5 — Auth Mock + 敏感資料防護

### 5.1 Mock JWT
- [ ] `npm i jose`（或自己 base64 也行，但 jose 比較像真實環境）
- [ ] `lib/bff/auth/jwt.ts`：`signMockJwt(payload)` / `verifyMockJwt(token)`，用 `JWT_SECRET` env var
- [ ] 在 `.env.local` 加 `JWT_SECRET=dev-secret-change-me`
- [ ] 驗收：簽出來的 token 可被自己驗回原本的 payload

### 5.2 Login / Logout Route Handlers
- [ ] `app/api/auth/login/route.ts`：
  - 接 `{ email, password }`
  - 對 mock users 比對（隨便一組就 ok）
  - 簽 JWT、`cookies().set('token', jwt, { httpOnly: true, secure: false, sameSite: 'lax' })`
  - 回 `{ ok: true }`
- [ ] `app/api/auth/logout/route.ts`：`cookies().delete('token')`
- [ ] 驗收：
  - DevTools Application → Cookies 看到 `token`、HttpOnly = ✓
  - DevTools console 跑 `document.cookie` 看不到 `token`

### 5.3 Login 頁面
- [ ] `app/login/page.tsx`：表單（react-hook-form + zod）→ POST `/api/auth/login` → 成功 router.push('/orders')
- [ ] 失敗顯示 `AppError.message`
- [ ] 驗收：登入流程跑得通

### 5.4 ⭐ Auth Guard
- [ ] `app/(account)/layout.tsx`：Server Component
  - `const token = cookies().get('token')?.value`
  - `if (!token) redirect('/login?next=...')`
  - 解 JWT 拿 user → 放 sidebar 顯示 hello
- [ ] 驗收：登出狀態打 `/orders` → 跳轉 `/login`

### 5.5 BFF client 自動帶 token
- [ ] `lib/bff/client.ts`：從 `cookies()` 讀 token 加進 `Authorization` header
- [ ] mock handler 檢查 header 沒帶就回 401（測試保護有效）
- [ ] 驗收：拿不到 token 的 endpoint 拿到 401，BFF 包成 `AppError(UNAUTHORIZED)`

### 5.6 ⭐ Bundle 安全檢查
- [ ] `npm run build`
- [ ] `Get-ChildItem .next/static -Recurse | Select-String -Pattern "cost|margin|supplier_id|JWT_SECRET"` → 應該 0 個結果
- [ ] 驗收：production bundle 找不到敏感字串

### 5.7 Phase 5 收尾
- [ ] git commit: `feat(phase-5): mock auth with httpOnly cookies and sensitive filter`

---

## Phase 6 — Cache 策略 + 錯誤標準化

### 6.1 Cache tags 完整化
- [ ] 商品列表 fetch：`tags: ['products:list']`
- [ ] 商品詳情 fetch：`tags: ['products:list', `product:${slug}`]`
- [ ] 用戶資料 fetch：`cache: 'no-store'`
- [ ] 結帳相關 fetch：`cache: 'no-store'`
- [ ] 驗收：每個 fetch 都明確設定 cache 策略（不靠預設）

### 6.2 ⭐ On-demand Revalidate
- [ ] `app/api/revalidate/route.ts`：
  - 接 webhook payload `{ slug?, secret }`
  - 驗證 `secret === process.env.REVALIDATE_SECRET`
  - 呼叫 `revalidateTag(`product:${slug}`)` 或 `revalidateTag('products:list')`
- [ ] 在 admin 頁面或首頁加一個按鈕，模擬「後端商品更新」觸發 revalidate
- [ ] 驗收：
  - 改 seed 資料、按按鈕 → 重整商品詳情頁立刻看到新內容（不用 rebuild）

### 6.3 錯誤畫面統一
- [ ] 各路由的 `error.tsx` 都用同一個 `<ErrorBoundary />` component（顯示 message + traceId + 「重新整理」按鈕）
- [ ] `app/global-error.tsx`：root error boundary
- [ ] 驗收：把不同錯誤觸發看畫面一致

### 6.4 業務錯誤示範
- [ ] mock handler 加一個 `/api/mock/checkout` 永遠回 `{ code: 'OUT_OF_STOCK', ... }` 422
- [ ] checkout 頁面用 Server Action 呼叫 → 拋 `AppError` → 被 error.tsx 接住
- [ ] 驗收：結帳一定看到「庫存不足」帶 traceId 的錯誤頁

### 6.5 Phase 6 收尾
- [ ] git commit: `feat(phase-6): tag-based revalidation and standardized errors`

---

## Phase 7 — 收尾與打磨

### 7.1 SEO 資源
- [ ] `app/sitemap.ts`：列出所有商品 slug
- [ ] `app/robots.ts`
- [ ] `app/opengraph-image.tsx`（給首頁產 OG image）
- [ ] `app/(shop)/products/[slug]/opengraph-image.tsx`（給每個商品產 OG image）
- [ ] 驗收：`/sitemap.xml`、`/robots.txt`、`/opengraph-image` 都回正確內容

### 7.2 可及性 / a11y
- [ ] 全站鍵盤導覽：tab 順序合理、focus ring 看得到
- [ ] 圖片 alt、按鈕 aria-label
- [ ] Lighthouse a11y > 95
- [ ] 驗收：Chrome DevTools Lighthouse run 過

### 7.3 效能
- [ ] 所有商品圖換 `<Image>`（含 sizes prop）
- [ ] 字型用 `next/font`（已在 Phase 1.4 做）
- [ ] 大 client component 切 `dynamic(() => import(...), { ssr: false })`
- [ ] Lighthouse perf > 90（dev mode 不準，要 `npm run build && npm start`）
- [ ] 驗收：Lighthouse 報表貼到 PR 描述

### 7.4 單元測試（最痛點）
- [ ] `npm i -D vitest @vitest/ui`
- [ ] 測 `lib/bff/mappers/product.ts`：raw → domain 對映正確
- [ ] 測 `lib/bff/filters/product.ts`：敏感欄位確實被擋
- [ ] 測 `lib/bff/errors.ts`：envelope 形狀
- [ ] 驗收：`npm run test` 全綠

### 7.5 README + 架構圖
- [ ] 更新 root `README.md`：
  - 一段話介紹專案在解什麼痛點
  - 架構圖（用 mermaid 或 ASCII art）
  - 「如何跑起來」
  - 「如何 demo 每個痛點」（呼應 PLAN 第七節驗證計畫）
- [ ] 驗收：README 給陌生人讀也看得懂

### 7.6 部署
- [ ] Push 到 GitHub
- [ ] Vercel import、設好 env var
- [ ] 確認線上版 MSW 也能跑（或改用 `/api/_mock/*` 退守方案）
- [ ] 驗收：拿到一條 Vercel URL 能 demo

### 7.7 Phase 7 收尾
- [ ] git tag `v1.0.0` 並 push
- [ ] git commit: `chore(phase-7): polish, tests, docs, deploy`

---

## 通用 Tips

- **遇到不懂的概念就停下來查**，這份清單只是路線圖，不是教學
- **每個 Phase 都應該能獨立 demo**，不要把 Phase 4 的東西塞到 Phase 2
- **Commit 訊息用 `feat(phase-N): ...`**，方便日後回看每個 Phase 的範圍
- **卡 90 分鐘就求助**，不要硬鑽——MSW 在 SSR 的設定、Tailwind v4 的 config、Next 16 與 15 的差異都是常見坑
