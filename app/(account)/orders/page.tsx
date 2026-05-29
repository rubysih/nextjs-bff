import { getSessionUser } from "@/lib/bff/auth/session";
import { getOrdersForUser } from "@/lib/bff/services/account";
import { formatMoney } from "@/lib/utils/money";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  pending: "待付款",
  paid: "已付款",
  shipped: "已出貨",
  delivered: "已送達",
  cancelled: "已取消",
};

export default async function OrdersPage() {
  const session = await getSessionUser();
  if (!session) return null; // layout 已 redirect

  const orders = await getOrdersForUser(session.sub);

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">訂單</h1>
      {orders.length === 0 ? (
        <p className="text-muted-foreground">尚無訂單。</p>
      ) : (
        <ul className="divide-y border rounded">
          {orders.map((order) => (
            <li key={order.id} className="p-3 flex items-center justify-between text-sm">
              <div className="space-y-0.5">
                <div className="font-mono text-xs text-muted-foreground">
                  {order.id}
                </div>
                <div>{order.itemCount} 件 · {STATUS_LABEL[order.status]}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">{formatMoney(order.total)}</div>
                <div className="text-xs text-muted-foreground">
                  {order.createdAt.toLocaleDateString("zh-TW")}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
