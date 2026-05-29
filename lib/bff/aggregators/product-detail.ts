import { bffFetch, bffFetchAuthed } from "@/lib/bff/client";
import { filterProduct } from "@/lib/bff/filters/product";
import {
  mapFavorite,
  mapInventory,
  mapProduct,
  mapRecommendations,
  mapReview,
} from "@/lib/bff/mappers/product";
import { AppError, ErrorCode, makeTraceId } from "@/lib/bff/errors";
import type {
  ProductDetail,
} from "@/lib/domain/product";
import type {
  RawInventory,
  RawPaginatedResponse,
  RawProduct,
  RawRecommendation,
  RawReview,
} from "@/types/api";

interface RawFavoriteResponse {
  product_id: string;
  user_id: string | null;
  is_favorited: boolean;
}

/**
 * 商品詳情頁聚合器：BFF 一次發 5 個 mock API（Promise.all），
 * server-side 組合好給 Server Component 一次拿到完整 ProductDetail。
 *
 * 失敗策略：
 * - 商品本體失敗 → 直接拋（沒有產品就無法顯示頁面）
 * - 非關鍵 (inventory/reviews/recommendations/favorite) 失敗 → 用 sensible fallback，
 *   讓頁面仍能渲染。錯誤透過 console 留下 traceId 供觀察。
 */
export async function getProductDetail(slug: string): Promise<ProductDetail> {
  const traceId = makeTraceId();

  const productPromise = bffFetch<RawProduct>(`/api/mock/products/${slug}`, {
    next: { revalidate: 3600, tags: ["products:list", `product:${slug}`] },
  });

  const inventoryPromise = bffFetch<RawInventory>(
    `/api/mock/products/${slug}/inventory`,
    { next: { revalidate: 60, tags: [`product:${slug}`] } },
  );

  const reviewsPromise = bffFetch<RawPaginatedResponse<RawReview>>(
    `/api/mock/products/${slug}/reviews?limit=5`,
    { next: { revalidate: 600, tags: [`product:${slug}:reviews`] } },
  );

  const recommendationsPromise = bffFetch<RawRecommendation>(
    `/api/mock/products/${slug}/recommendations`,
    { next: { revalidate: 1800, tags: [`product:${slug}:recommendations`] } },
  );

  // favorite 需要 user context（從 httpOnly cookie），使用 authed 版本
  const favoritePromise = bffFetchAuthed<RawFavoriteResponse>(
    `/api/mock/products/${slug}/favorite`,
    { cache: "no-store" },
  ).catch((err) => {
    console.warn(
      `[product-detail] favorite fetch failed (traceId=${traceId})`,
      err,
    );
    return {
      product_id: slug,
      user_id: null,
      is_favorited: false,
    } satisfies RawFavoriteResponse;
  });

  const [
    productResult,
    inventoryResult,
    reviewsResult,
    recommendationsResult,
    favoriteResult,
  ] = await Promise.allSettled([
    productPromise,
    inventoryPromise,
    reviewsPromise,
    recommendationsPromise,
    favoritePromise,
  ]);

  if (productResult.status === "rejected") {
    const cause = productResult.reason;
    if (cause instanceof AppError) throw cause;
    throw new AppError({
      code: ErrorCode.UPSTREAM,
      message: "無法載入商品本體",
      traceId,
      cause,
    });
  }

  const product = mapProduct(filterProduct(productResult.value));

  const inventory =
    inventoryResult.status === "fulfilled"
      ? mapInventory(inventoryResult.value)
      : {
          productId: product.id,
          totalStock: product.totalStock,
          buckets: [],
          backorderAllowed: product.backorderAllowed,
          lastCheckedAt: new Date(),
        };

  const reviewsRaw =
    reviewsResult.status === "fulfilled"
      ? reviewsResult.value
      : { data: [] as RawReview[], meta: { total: 0, page: 1, page_size: 0 } };

  const recommendations =
    recommendationsResult.status === "fulfilled"
      ? mapRecommendations(recommendationsResult.value)
      : [];

  const favorite =
    favoriteResult.status === "fulfilled"
      ? mapFavorite(favoriteResult.value)
      : { productId: product.id, isFavorited: false };

  return {
    product,
    inventory,
    reviews: {
      items: reviewsRaw.data.map(mapReview),
      total: reviewsRaw.meta.total,
    },
    recommendations,
    favorite,
  };
}

/**
 * 預生成熱門商品：用 seed 中前 50 個商品的 slug。
 * 這支函式只在 server 端（build 時）使用，可安全地讀 mock seed。
 */
export async function getFeaturedSlugs(limit = 50): Promise<string[]> {
  const { getSeed } = await import("@/mocks/data/seed");
  return getSeed()
    .products.slice(0, limit)
    .map((p) => p.slug);
}
