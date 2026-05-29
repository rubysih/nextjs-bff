import type { RawInventory } from "@/types/api";
import { getSeed, maybeFailRandomly } from "@/mocks/data/seed";
import type { MockResult } from "@/mocks/handlers/products";

export function getInventoryByProductId(
  productId: string,
): MockResult<RawInventory> {
  if (maybeFailRandomly()) {
    return { status: 500, body: { error: "inventory upstream down" } };
  }
  const { productsById } = getSeed();
  const product = productsById.get(productId);
  if (!product) {
    return {
      status: 404,
      body: { code: "NOT_FOUND", message: "inventory not found" },
    };
  }
  return {
    status: 200,
    body: {
      product_id: product.product_id,
      warehouses: product.inventory.warehouses,
      backorder_allowed: product.inventory.backorder_allowed,
      last_checked_at: new Date().toISOString(),
    },
  };
}
