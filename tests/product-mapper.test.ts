import { describe, expect, it } from "vitest";
import {
  mapInventory,
  mapProduct,
  mapProductListItem,
} from "@/lib/bff/mappers/product";
import { filterProduct } from "@/lib/bff/filters/product";
import type { RawInventory, RawProduct } from "@/types/api";

function makeRaw(): RawProduct {
  return {
    product_id: "p1",
    sku: "SKU-1",
    slug: "demo",
    name: "Demo Product",
    description: "desc",
    category: { id: "c1", name: "Cat", path: ["root", "cat"] },
    pricing: {
      list_price: { amount: 1000, currency: "TWD" },
      sale_price: { amount: 800, currency: "TWD" },
      tiers: [
        { min_qty: 1, unit_price: 800 },
        { min_qty: 10, unit_price: 750 },
      ],
    },
    images: [
      { url: "a.jpg", alt: "alt a", is_primary: true },
      { url: "b.jpg", alt: "alt b", is_primary: false },
    ],
    inventory: {
      warehouses: [
        { warehouse_id: "w1", location: "Taipei", stock: 5, reserved: 1 },
        { warehouse_id: "w2", location: "Taichung", stock: 3, reserved: 0 },
      ],
      backorder_allowed: true,
    },
    rating: { average: 4.2, count: 50 },
    tags: ["hot"],
    is_featured: true,
    created_at: "2024-03-01T12:00:00Z",
    updated_at: "2024-04-02T12:00:00Z",
    cost: { amount: 400, currency: "TWD" },
    margin: 0.5,
    supplier_id: "sup",
    internal_notes: "n/a",
  };
}

describe("mapProductListItem", () => {
  it("converts snake_case → camelCase and flattens stock", () => {
    const item = mapProductListItem(filterProduct(makeRaw()));
    expect(item.id).toBe("p1");
    expect(item.slug).toBe("demo");
    expect(item.salePrice?.amount).toBe(800);
    expect(item.listPrice.amount).toBe(1000);
    expect(item.totalStock).toBe(7); // (5-1) + (3-0)
    expect(item.primaryImage?.url).toBe("a.jpg");
    expect(item.ratingAverage).toBe(4.2);
  });
});

describe("mapProduct", () => {
  it("returns Date objects for ISO timestamps", () => {
    const product = mapProduct(filterProduct(makeRaw()));
    expect(product.createdAt).toBeInstanceOf(Date);
    expect(product.updatedAt).toBeInstanceOf(Date);
    expect(product.createdAt.getUTCFullYear()).toBe(2024);
  });

  it("normalizes pricing tiers to camelCase", () => {
    const product = mapProduct(filterProduct(makeRaw()));
    expect(product.pricingTiers).toEqual([
      { minQty: 1, unitPrice: 800 },
      { minQty: 10, unitPrice: 750 },
    ]);
  });
});

describe("mapInventory", () => {
  it("derives available per bucket and total", () => {
    const raw: RawInventory = {
      product_id: "p1",
      warehouses: [
        { warehouse_id: "w1", location: "Taipei", stock: 10, reserved: 2 },
        { warehouse_id: "w2", location: "Taichung", stock: 5, reserved: 5 },
      ],
      backorder_allowed: false,
      last_checked_at: "2024-04-02T00:00:00Z",
    };
    const inventory = mapInventory(raw);
    expect(inventory.totalStock).toBe(8);
    expect(inventory.buckets[0]).toEqual({
      warehouseId: "w1",
      location: "Taipei",
      available: 8,
    });
    expect(inventory.buckets[1].available).toBe(0);
  });
});
