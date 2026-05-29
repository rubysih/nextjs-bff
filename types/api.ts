/**
 * 「後端」原始格式（刻意做難看）：
 * - snake_case
 * - 巢狀（inventory.warehouses[]、pricing.tiers[]）
 * - 含敏感欄位（cost、margin、supplier_id、internal_notes）
 * - 日期是 ISO 8601 字串
 *
 * BFF 層負責把這些髒資料轉成乾淨的 domain model 給前端用。
 */

export interface RawMoney {
  amount: number;
  currency: string;
}

export interface RawWarehouseStock {
  warehouse_id: string;
  location: string;
  stock: number;
  reserved: number;
}

export interface RawPricingTier {
  min_qty: number;
  unit_price: number;
}

export interface RawImage {
  url: string;
  alt: string;
  is_primary: boolean;
}

export interface RawProduct {
  product_id: string;
  sku: string;
  slug: string;
  name: string;
  description: string;
  category: {
    id: string;
    name: string;
    path: string[];
  };
  pricing: {
    list_price: RawMoney;
    sale_price: RawMoney | null;
    tiers: RawPricingTier[];
  };
  images: RawImage[];
  inventory: {
    warehouses: RawWarehouseStock[];
    backorder_allowed: boolean;
  };
  rating: {
    average: number;
    count: number;
  };
  tags: string[];
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  // 敏感欄位（client 不能看到）
  cost: RawMoney;
  margin: number;
  supplier_id: string;
  internal_notes: string;
}

export interface RawInventory {
  product_id: string;
  warehouses: RawWarehouseStock[];
  backorder_allowed: boolean;
  last_checked_at: string;
}

export interface RawReview {
  review_id: string;
  product_id: string;
  user_id: string;
  user_display_name: string;
  rating: number;
  title: string;
  body: string;
  helpful_count: number;
  created_at: string;
  is_verified_purchase: boolean;
}

export interface RawUser {
  user_id: string;
  email: string;
  display_name: string;
  password_hash: string; // mock
  created_at: string;
  // 敏感欄位
  internal_role: string;
  ssn_last4: string;
}

export interface RawOrder {
  order_id: string;
  user_id: string;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  total: RawMoney;
  line_items: Array<{
    product_id: string;
    quantity: number;
    unit_price: RawMoney;
  }>;
  shipping_address: {
    line1: string;
    line2: string | null;
    city: string;
    region: string;
    postal_code: string;
    country: string;
  };
  created_at: string;
  updated_at: string;
}

export interface RawRecommendation {
  product_id: string;
  recommended: Array<{
    product_id: string;
    slug: string;
    name: string;
    image_url: string;
    list_price: RawMoney;
  }>;
}

export interface RawFavoriteStatus {
  product_id: string;
  user_id: string | null;
  is_favorited: boolean;
}

export interface RawPaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    page_size: number;
  };
}

export interface RawErrorPayload {
  // 後端 endpoint 故意回不同形狀，BFF 要統一吃下來
  error?: string;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
  code?: string;
}
