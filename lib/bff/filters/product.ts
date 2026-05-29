import type { RawProduct } from "@/types/api";

/**
 * 白名單欄位：明確列出 client 可見的欄位，比 blacklist 安全。
 * 任何後端新加的欄位若沒列在這裡都會被擋掉。
 */
const ALLOWED_FIELDS = [
  "product_id",
  "sku",
  "slug",
  "name",
  "description",
  "category",
  "pricing",
  "images",
  "inventory",
  "rating",
  "tags",
  "is_featured",
  "created_at",
  "updated_at",
] as const;

type AllowedField = (typeof ALLOWED_FIELDS)[number];
export type SafeRawProduct = Pick<RawProduct, AllowedField>;

export function filterProduct(raw: RawProduct): SafeRawProduct {
  const out = {} as Record<string, unknown>;
  for (const key of ALLOWED_FIELDS) {
    out[key] = raw[key];
  }
  return out as SafeRawProduct;
}

export function filterProducts(raws: RawProduct[]): SafeRawProduct[] {
  return raws.map(filterProduct);
}
