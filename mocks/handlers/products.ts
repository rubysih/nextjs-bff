import type { RawPaginatedResponse, RawProduct } from "@/types/api";
import { getSeed, maybeFailRandomly } from "@/mocks/data/seed";

export interface ListProductsParams {
  page?: number;
  pageSize?: number;
  category?: string;
  q?: string;
}

export interface MockResult<T> {
  status: number;
  body: T | { error?: string; message?: string; code?: string };
}

export function listProducts(
  params: ListProductsParams,
): MockResult<RawPaginatedResponse<RawProduct>> {
  if (maybeFailRandomly()) {
    return { status: 500, body: { error: "upstream timeout" } };
  }

  const { products } = getSeed();
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.max(1, Math.min(100, params.pageSize ?? 20));

  let filtered = products;
  if (params.category) {
    filtered = filtered.filter(
      (product) => product.category.id === params.category,
    );
  }
  if (params.q) {
    const q = params.q.toLowerCase();
    filtered = filtered.filter((product) =>
      product.name.toLowerCase().includes(q),
    );
  }

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const slice = filtered.slice(start, start + pageSize);

  return {
    status: 200,
    body: {
      data: slice,
      meta: { total, page, page_size: pageSize },
    },
  };
}

export function getProductBySlug(slug: string): MockResult<RawProduct> {
  if (maybeFailRandomly()) {
    return { status: 500, body: { message: "internal error" } };
  }
  const { productsBySlug } = getSeed();
  const product = productsBySlug.get(slug);
  if (!product) {
    return { status: 404, body: { code: "NOT_FOUND", message: "product not found" } };
  }
  return { status: 200, body: product };
}
