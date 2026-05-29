import type { Metadata } from "next";
import { getProducts } from "@/lib/bff/services/products";
import { ProductCard } from "@/components/product/ProductCard";

export const metadata: Metadata = {
  title: "商品列表",
  description: "瀏覽所有商品，每小時自動更新（ISR）。",
};

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? "1"));
  const result = await getProducts({ page, pageSize: 20 });

  return (
    <section className="space-y-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">商品列表</h1>
          <p className="text-sm text-muted-foreground">
            共 {result.total} 件商品 · 第 {result.page} 頁
          </p>
        </div>
      </header>
      <ul
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        aria-label="商品列表"
      >
        {result.items.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
      <Pagination page={result.page} pageSize={result.pageSize} total={result.total} />
    </section>
  );
}

function Pagination({
  page,
  pageSize,
  total,
}: {
  page: number;
  pageSize: number;
  total: number;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const prev = page > 1 ? page - 1 : null;
  const next = page < totalPages ? page + 1 : null;
  return (
    <nav className="flex items-center justify-center gap-4 text-sm" aria-label="分頁">
      {prev ? (
        <a href={`/products?page=${prev}`} className="underline">
          上一頁
        </a>
      ) : (
        <span className="text-muted-foreground">上一頁</span>
      )}
      <span>
        {page} / {totalPages}
      </span>
      {next ? (
        <a href={`/products?page=${next}`} className="underline">
          下一頁
        </a>
      ) : (
        <span className="text-muted-foreground">下一頁</span>
      )}
    </nav>
  );
}
