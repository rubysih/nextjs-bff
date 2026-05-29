import { bffFetch } from "@/lib/bff/client";
import { filterProduct, filterProducts } from "@/lib/bff/filters/product";
import {
  mapProduct,
  mapProductListItem,
} from "@/lib/bff/mappers/product";
import type {
  PageResult,
  Product,
  ProductListItem,
} from "@/lib/domain/product";
import type { RawPaginatedResponse, RawProduct } from "@/types/api";

export interface ListProductsArgs {
  page?: number;
  pageSize?: number;
  category?: string;
  q?: string;
}

export async function getProducts(
  args: ListProductsArgs = {},
): Promise<PageResult<ProductListItem>> {
  const params = new URLSearchParams();
  if (args.page) params.set("page", String(args.page));
  if (args.pageSize) params.set("page_size", String(args.pageSize));
  if (args.category) params.set("category", args.category);
  if (args.q) params.set("q", args.q);
  const qs = params.toString();
  const path = `/api/mock/products${qs ? `?${qs}` : ""}`;

  const raw = await bffFetch<RawPaginatedResponse<RawProduct>>(path, {
    next: { revalidate: 3600, tags: ["products:list"] },
  });

  const safeItems = filterProducts(raw.data);
  return {
    items: safeItems.map(mapProductListItem),
    total: raw.meta.total,
    page: raw.meta.page,
    pageSize: raw.meta.page_size,
  };
}

export async function getProductBySlug(slug: string): Promise<Product> {
  const raw = await bffFetch<RawProduct>(`/api/mock/products/${slug}`, {
    next: { revalidate: 3600, tags: ["products:list", `product:${slug}`] },
  });
  return mapProduct(filterProduct(raw));
}
