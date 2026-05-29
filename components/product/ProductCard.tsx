import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils/money";
import type { ProductListItem } from "@/lib/domain/product";

interface ProductCardProps {
  product: ProductListItem;
}

export function ProductCard({ product }: ProductCardProps) {
  const price = product.salePrice ?? product.listPrice;
  const hasSale = product.salePrice !== null;
  return (
    <Link
      href={`/products/${product.slug}`}
      aria-label={`查看 ${product.name}`}
      className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
    >
      <Card className="overflow-hidden h-full transition-shadow group-hover:shadow-md">
        <div className="aspect-square relative bg-muted">
          {product.primaryImage ? (
            <Image
              src={product.primaryImage.url}
              alt={product.primaryImage.alt}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-muted-foreground text-xs">
              無圖
            </div>
          )}
          {product.totalStock === 0 && (
            <span className="absolute top-2 left-2 text-xs px-2 py-0.5 rounded bg-destructive text-destructive-foreground">
              缺貨
            </span>
          )}
          {hasSale && (
            <span className="absolute top-2 right-2 text-xs px-2 py-0.5 rounded bg-primary text-primary-foreground">
              特價
            </span>
          )}
        </div>
        <CardContent className="p-3 space-y-1">
          <div className="text-xs text-muted-foreground">
            {product.category.name}
          </div>
          <div className="font-medium line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-semibold">{formatMoney(price)}</span>
            {hasSale && (
              <span className="text-xs text-muted-foreground line-through">
                {formatMoney(product.listPrice)}
              </span>
            )}
          </div>
          <div className="text-xs text-muted-foreground">
            ★ {product.ratingAverage.toFixed(1)}（{product.ratingCount}）
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
