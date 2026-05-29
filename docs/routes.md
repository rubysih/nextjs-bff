# Routes

Base URL 預設 `http://localhost:3000`（`next dev`）。

> 注意：dev server 必須從 worktree 目錄啟動（`cd .claude\worktrees\nextjs-bff-dev && npm run dev`），主 repo 的 `app/` 目錄不含這些路由。

## Pages

| URL | 頁面簡介 | 對應檔案 |
|---|---|---|
| `/` | 首頁。Hero 區塊 + 「瀏覽商品」「關於專案」CTA，含 `RevalidateButton`（管理員手動觸發 ISR 重新驗證）。 | [app/(marketing)/page.tsx](../app/(marketing)/page.tsx) |
| `/about` | 專案說明頁。介紹 BFF 架構解決的痛點（SEO、資料格式統一、聚合請求、敏感欄位過濾、cache、錯誤格式）。靜態內容。 | [app/(marketing)/about/page.tsx](../app/(marketing)/about/page.tsx) |
| `/products` `/products?page=N` | 商品列表。Server Component，呼叫 BFF `getProducts({ page, pageSize: 20 })`，網格排列 + 上下頁。 | [app/(shop)/products/page.tsx](../app/(shop)/products/page.tsx) |
| `/products/[slug]` | 商品詳情。ISR `revalidate=3600`，BFF aggregator 聚合 product / inventory / reviews / recommendations / favorite，輸出 JSON-LD（schema.org Product）給 SEO。 | [app/(shop)/products/[slug]/page.tsx](../app/(shop)/products/[slug]/page.tsx) |
| `/cart` | 購物車（CSR）。目前是 placeholder，預計 Phase 6 接 zustand + localStorage。 | [app/(shop)/cart/page.tsx](../app/(shop)/cart/page.tsx) |
| `/checkout` | 結帳頁。`force-dynamic`，未登入會 `redirect("/login?next=/checkout")`；按「下單」呼叫 mock checkout，固定回 422 OUT_OF_STOCK 示範錯誤標準化。 | [app/(shop)/checkout/page.tsx](../app/(shop)/checkout/page.tsx) ＋ Server Action [actions.ts](../app/(shop)/checkout/actions.ts) |
| `/login` | 登入。已登入會 redirect 到 `?next=` 或 `/orders`；預填 seed 中第一位 user 的 email 給 demo 用。 | [app/login/page.tsx](../app/login/page.tsx) |
| `/orders` | 訂單列表（需登入，account layout 守門）。顯示 user 的所有訂單，含狀態（pending/paid/shipped/delivered/cancelled）、件數、總額、日期。 | [app/(account)/orders/page.tsx](../app/(account)/orders/page.tsx) |
| `/profile` | 個人資料（需登入）。顯示當前 session 的姓名、email、user ID。 | [app/(account)/profile/page.tsx](../app/(account)/profile/page.tsx) |
| `/sitemap.xml` | 動態 sitemap，由 Next.js Metadata API 產生。 | [app/sitemap.ts](../app/sitemap.ts) |
| `/robots.txt` | 動態 robots，由 Next.js Metadata API 產生。 | [app/robots.ts](../app/robots.ts) |

## Layouts / 共用

| 範圍 | 用途 | 檔案 |
|---|---|---|
| 全站 root layout | 全域字型、CSS、`<html>` 結構。 | [app/layout.tsx](../app/layout.tsx) |
| `(account)` 群組 layout | 守門：未登入 redirect `/login?next=/orders`；左側顯示 user info + 導航 + Logout 按鈕。 | [app/(account)/layout.tsx](../app/(account)/layout.tsx) |
| 全域錯誤 | 未被任何 error boundary 接住時的最終 fallback。 | [app/global-error.tsx](../app/global-error.tsx) |
| `/products` 區段邊界 | 列表頁的 loading skeleton 與 error UI。 | [products/loading.tsx](../app/(shop)/products/loading.tsx)、[products/error.tsx](../app/(shop)/products/error.tsx) |
| `/products/[slug]` 區段邊界 | 詳情頁的 loading / error / 找不到商品（`notFound()`）。 | [[slug]/loading.tsx](../app/(shop)/products/[slug]/loading.tsx)、[[slug]/error.tsx](../app/(shop)/products/[slug]/error.tsx)、[[slug]/not-found.tsx](../app/(shop)/products/[slug]/not-found.tsx) |
| `/checkout` 區段邊界 | 結帳錯誤 UI（顯示 BFF AppError 統一格式）。 | [checkout/error.tsx](../app/(shop)/checkout/error.tsx) |

## API Routes

給 fetch 用；瀏覽器直接訪問僅 GET handler 會有意義。

| URL | 用途 | 檔案 |
|---|---|---|
| `/api/auth/login` | 真正的登入端點，驗證後簽 JWT、寫 httpOnly cookie。 | [app/api/auth/login/route.ts](../app/api/auth/login/route.ts) |
| `/api/auth/logout` | 清掉 session cookie。 | [app/api/auth/logout/route.ts](../app/api/auth/logout/route.ts) |
| `/api/revalidate` | 手動觸發 tag-based revalidation（首頁的 `RevalidateButton` 會打）。 | [app/api/revalidate/route.ts](../app/api/revalidate/route.ts) |
| `/api/mock/auth` | 模擬後端：登入驗證。 | [app/api/mock/auth/route.ts](../app/api/mock/auth/route.ts) |
| `/api/mock/me` | 模擬後端：取得當前 user。 | [app/api/mock/me/route.ts](../app/api/mock/me/route.ts) |
| `/api/mock/checkout` | 模擬後端：固定回 422 OUT_OF_STOCK。 | [app/api/mock/checkout/route.ts](../app/api/mock/checkout/route.ts) |
| `/api/mock/products` | 模擬後端：商品列表（snake_case、髒資料格式）。 | [app/api/mock/products/route.ts](../app/api/mock/products/route.ts) |
| `/api/mock/products/[slug]` | 模擬後端：商品詳情。 | [app/api/mock/products/[slug]/route.ts](../app/api/mock/products/[slug]/route.ts) |
| `/api/mock/products/[slug]/inventory` | 模擬後端：庫存（多倉）。 | [app/api/mock/products/[slug]/inventory/route.ts](../app/api/mock/products/[slug]/inventory/route.ts) |
| `/api/mock/products/[slug]/reviews` | 模擬後端：評論列表。 | [app/api/mock/products/[slug]/reviews/route.ts](../app/api/mock/products/[slug]/reviews/route.ts) |
| `/api/mock/products/[slug]/recommendations` | 模擬後端：推薦商品。 | [app/api/mock/products/[slug]/recommendations/route.ts](../app/api/mock/products/[slug]/recommendations/route.ts) |
| `/api/mock/products/[slug]/favorite` | 模擬後端：收藏狀態。 | [app/api/mock/products/[slug]/favorite/route.ts](../app/api/mock/products/[slug]/favorite/route.ts) |
