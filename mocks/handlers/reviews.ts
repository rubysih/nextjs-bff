import type { RawPaginatedResponse, RawReview } from "@/types/api";
import { getSeed, maybeFailRandomly } from "@/mocks/data/seed";
import type { MockResult } from "@/mocks/handlers/products";

export function listReviewsByProductId(
  productId: string,
  limit = 5,
): MockResult<RawPaginatedResponse<RawReview>> {
  if (maybeFailRandomly()) {
    return { status: 500, body: { error: "review service unavailable" } };
  }
  const { reviewsByProductId } = getSeed();
  const reviews = (reviewsByProductId.get(productId) ?? [])
    .slice()
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const slice = reviews.slice(0, limit);
  return {
    status: 200,
    body: {
      data: slice,
      meta: { total: reviews.length, page: 1, page_size: limit },
    },
  };
}
