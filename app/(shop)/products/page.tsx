import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "商品列表",
  description: "瀏覽所有商品。",
};

export default function ProductsPage() {
  return (
    <section>
      <h1 className="text-2xl font-semibold mb-6">商品列表</h1>
      <p className="text-muted-foreground">Phase 3 會接上 BFF + Mock 後端。</p>
    </section>
  );
}
