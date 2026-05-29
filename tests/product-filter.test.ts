import { describe, expect, it } from "vitest";
import { filterProduct } from "@/lib/bff/filters/product";
import type { RawProduct } from "@/types/api";

function makeRaw(): RawProduct {
  return {
    product_id: "p1",
    sku: "SKU",
    slug: "x",
    name: "Test",
    description: "desc",
    category: { id: "c1", name: "Cat", path: ["root", "cat"] },
    pricing: {
      list_price: { amount: 100, currency: "TWD" },
      sale_price: null,
      tiers: [{ min_qty: 1, unit_price: 100 }],
    },
    images: [{ url: "u", alt: "a", is_primary: true }],
    inventory: {
      warehouses: [
        { warehouse_id: "w", location: "TW", stock: 5, reserved: 0 },
      ],
      backorder_allowed: false,
    },
    rating: { average: 4, count: 10 },
    tags: ["new"],
    is_featured: false,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-02-01T00:00:00Z",
    cost: { amount: 50, currency: "TWD" },
    margin: 0.5,
    supplier_id: "secret",
    internal_notes: "do not leak",
  };
}

describe("filterProduct", () => {
  it("drops every sensitive field", () => {
    const filtered = filterProduct(makeRaw()) as unknown as Record<string, unknown>;
    expect("cost" in filtered).toBe(false);
    expect("margin" in filtered).toBe(false);
    expect("supplier_id" in filtered).toBe(false);
    expect("internal_notes" in filtered).toBe(false);
  });

  it("keeps the whitelisted shape intact", () => {
    const filtered = filterProduct(makeRaw());
    expect(filtered.product_id).toBe("p1");
    expect(filtered.pricing.list_price.amount).toBe(100);
    expect(filtered.inventory.warehouses[0].stock).toBe(5);
  });

  it("never lets a future backend field through without code change", () => {
    const raw = { ...makeRaw(), top_secret_new_field: "leak" } as RawProduct & {
      top_secret_new_field?: string;
    };
    const filtered = filterProduct(raw) as unknown as Record<string, unknown>;
    expect("top_secret_new_field" in filtered).toBe(false);
  });
});
