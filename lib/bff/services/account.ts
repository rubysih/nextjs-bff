import { getSeed } from "@/mocks/data/seed";
import type { Money } from "@/lib/domain/product";

export interface OrderSummary {
  id: string;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  total: Money;
  itemCount: number;
  createdAt: Date;
}

export async function getOrdersForUser(userId: string): Promise<OrderSummary[]> {
  // Demo：seed 內每位 user 都有訂單。實務上會經 BFF→backend。
  return getSeed()
    .orders.filter((o) => o.user_id === userId)
    .map((o) => ({
      id: o.order_id,
      status: o.status,
      total: { amount: o.total.amount, currency: o.total.currency },
      itemCount: o.line_items.reduce((sum, i) => sum + i.quantity, 0),
      createdAt: new Date(o.created_at),
    }))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
