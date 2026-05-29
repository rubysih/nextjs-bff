import type {
  RawInventory,
  RawRecommendation,
  RawReview,
} from "@/types/api";
import type { SafeRawProduct } from "@/lib/bff/filters/product";
import type {
  FavoriteStatus,
  Money,
  Product,
  ProductImage,
  ProductInventory,
  ProductListItem,
  ProductRecommendation,
  ProductReview,
} from "@/lib/domain/product";

function mapMoney(raw: { amount: number; currency: string }): Money {
  return { amount: raw.amount, currency: raw.currency };
}

function mapImages(images: SafeRawProduct["images"]): ProductImage[] {
  return images.map((image) => ({
    url: image.url,
    alt: image.alt,
    isPrimary: image.is_primary,
  }));
}

function totalStockFromWarehouses(
  warehouses: SafeRawProduct["inventory"]["warehouses"],
): number {
  return warehouses.reduce(
    (sum, w) => sum + Math.max(0, w.stock - w.reserved),
    0,
  );
}

export function mapProductListItem(raw: SafeRawProduct): ProductListItem {
  const images = mapImages(raw.images);
  return {
    id: raw.product_id,
    slug: raw.slug,
    name: raw.name,
    category: { ...raw.category, path: [...raw.category.path] },
    listPrice: mapMoney(raw.pricing.list_price),
    salePrice: raw.pricing.sale_price ? mapMoney(raw.pricing.sale_price) : null,
    primaryImage: images.find((i) => i.isPrimary) ?? images[0] ?? null,
    totalStock: totalStockFromWarehouses(raw.inventory.warehouses),
    ratingAverage: raw.rating.average,
    ratingCount: raw.rating.count,
    tags: [...raw.tags],
    isFeatured: raw.is_featured,
  };
}

export function mapProduct(raw: SafeRawProduct): Product {
  const base = mapProductListItem(raw);
  return {
    ...base,
    sku: raw.sku,
    description: raw.description,
    images: mapImages(raw.images),
    pricingTiers: raw.pricing.tiers.map((tier) => ({
      minQty: tier.min_qty,
      unitPrice: tier.unit_price,
    })),
    backorderAllowed: raw.inventory.backorder_allowed,
    createdAt: new Date(raw.created_at),
    updatedAt: new Date(raw.updated_at),
  };
}

export function mapInventory(raw: RawInventory): ProductInventory {
  return {
    productId: raw.product_id,
    totalStock: totalStockFromWarehouses(raw.warehouses),
    buckets: raw.warehouses.map((w) => ({
      warehouseId: w.warehouse_id,
      location: w.location,
      available: Math.max(0, w.stock - w.reserved),
    })),
    backorderAllowed: raw.backorder_allowed,
    lastCheckedAt: new Date(raw.last_checked_at),
  };
}

export function mapReview(raw: RawReview): ProductReview {
  return {
    id: raw.review_id,
    rating: raw.rating,
    title: raw.title,
    body: raw.body,
    userDisplayName: raw.user_display_name,
    helpfulCount: raw.helpful_count,
    isVerifiedPurchase: raw.is_verified_purchase,
    createdAt: new Date(raw.created_at),
  };
}

export function mapRecommendations(
  raw: RawRecommendation,
): ProductRecommendation[] {
  return raw.recommended.map((r) => ({
    id: r.product_id,
    slug: r.slug,
    name: r.name,
    imageUrl: r.image_url,
    listPrice: mapMoney(r.list_price),
  }));
}

export function mapFavorite(raw: {
  product_id: string;
  is_favorited: boolean;
}): FavoriteStatus {
  return { productId: raw.product_id, isFavorited: raw.is_favorited };
}
