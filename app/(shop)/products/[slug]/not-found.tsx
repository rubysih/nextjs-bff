import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="max-w-md mx-auto py-12 text-center space-y-4">
      <h1 className="text-2xl font-semibold">找不到這個商品</h1>
      <p className="text-muted-foreground">
        商品可能已下架或網址有誤。
      </p>
      <Link href="/products" className="underline">
        回到商品列表
      </Link>
    </div>
  );
}
