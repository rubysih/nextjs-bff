import type { RawRecommendation } from "@/types/api";
import { getSeed, maybeFailRandomly } from "@/mocks/data/seed";
import type { MockResult } from "@/mocks/handlers/products";

export function getRecommendationsByProductId(
  productId: string,
): MockResult<RawRecommendation> {
  if (maybeFailRandomly()) {
    return { status: 500, body: { error: "rec service down" } };
  }
  const { products, productsById } = getSeed();
  const source = productsById.get(productId);
  if (!source) {
    return {
      status: 404,
      body: { code: "NOT_FOUND", message: "no recommendations" },
    };
  }
  const recommended = products
    .filter(
      (p) =>
        p.product_id !== productId && p.category.id === source.category.id,
    )
    .slice(0, 4)
    .map((p) => ({
      product_id: p.product_id,
      slug: p.slug,
      name: p.name,
      image_url: p.images[0]?.url ?? "",
      list_price: p.pricing.list_price,
    }));
  return {
    status: 200,
    body: {
      product_id: productId,
      recommended,
    },
  };
}
