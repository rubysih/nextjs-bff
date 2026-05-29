/**
 * 前端使用的乾淨型別。
 * - camelCase
 * - Date 物件
 * - 巢狀 inventory 展平為 totalStock
 * - 移除所有敏感欄位（cost、margin、supplierId、internalNotes）
 */

export interface Money {
  amount: number;
  currency: string;
}

export interface ProductImage {
  url: string;
  alt: string;
  isPrimary: boolean;
}

export interface ProductCategory {
  id: string;
  name: string;
  path: string[];
}

export interface ProductListItem {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  listPrice: Money;
  salePrice: Money | null;
  primaryImage: ProductImage | null;
  totalStock: number;
  ratingAverage: number;
  ratingCount: number;
  tags: string[];
  isFeatured: boolean;
}

export interface Product extends ProductListItem {
  sku: string;
  description: string;
  images: ProductImage[];
  pricingTiers: Array<{ minQty: number; unitPrice: number }>;
  backorderAllowed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductInventoryBucket {
  warehouseId: string;
  location: string;
  available: number;
}

export interface ProductInventory {
  productId: string;
  totalStock: number;
  buckets: ProductInventoryBucket[];
  backorderAllowed: boolean;
  lastCheckedAt: Date;
}

export interface ProductReview {
  id: string;
  rating: number;
  title: string;
  body: string;
  userDisplayName: string;
  helpfulCount: number;
  isVerifiedPurchase: boolean;
  createdAt: Date;
}

export interface ProductRecommendation {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  listPrice: Money;
}

export interface FavoriteStatus {
  productId: string;
  isFavorited: boolean;
}

export interface ProductDetail {
  product: Product;
  inventory: ProductInventory;
  reviews: {
    items: ProductReview[];
    total: number;
  };
  recommendations: ProductRecommendation[];
  favorite: FavoriteStatus;
}

export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
