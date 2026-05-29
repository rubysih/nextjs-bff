import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductDetail } from "@/lib/bff/aggregators/product-detail";
import { AppError, ErrorCode } from "@/lib/bff/errors";
import { formatMoney } from "@/lib/utils/money";
import { Card, CardContent } from "@/components/ui/card";

export const revalidate = 3600;
// 允許任意 slug 在執行階段以 ISR 渲染（generateStaticParams 列出來的會在 build 預生成，
// 沒列出的會在第一次請求時生成並寫入快取）。
export const dynamicParams = true;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  // Build 階段沒有 mock backend 可打，因此回空陣列：所有商品都採 on-demand ISR。
  // 若把 mock backend 抽到 build 期間可達的地方，這裡可改成回前 50 個 slug。
  return [] satisfies Array<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { product } = await getProductDetail(slug);
    const image = product.primaryImage?.url;
    return {
      title: product.name,
      description: product.description.slice(0, 160),
      openGraph: {
        title: product.name,
        description: product.description.slice(0, 160),
        images: image ? [{ url: image, alt: product.primaryImage?.alt }] : [],
      },
    };
  } catch {
    return { title: "商品" };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;

  let detail;
  try {
    detail = await getProductDetail(slug);
  } catch (err) {
    if (err instanceof AppError && err.code === ErrorCode.NOT_FOUND) {
      notFound();
    }
    throw err;
  }

  const { product, inventory, reviews, recommendations, favorite } = detail;
  const price = product.salePrice ?? product.listPrice;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: product.images.map((image) => image.url),
    brand: { "@type": "Brand", name: product.category.name },
    aggregateRating: product.ratingCount
      ? {
          "@type": "AggregateRating",
          ratingValue: product.ratingAverage,
          reviewCount: product.ratingCount,
        }
      : undefined,
    offers: {
      "@type": "Offer",
      url: `/products/${product.slug}`,
      priceCurrency: price.currency,
      price: price.amount,
      availability:
        inventory.totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <article className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="space-y-3">
        {product.primaryImage && (
          <div className="aspect-square relative bg-muted overflow-hidden rounded">
            <Image
              src={product.primaryImage.url}
              alt={product.primaryImage.alt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        )}
        <div className="grid grid-cols-3 gap-2">
          {product.images
            .filter((image) => !image.isPrimary)
            .map((image) => (
              <div
                key={image.url}
                className="aspect-square relative bg-muted rounded overflow-hidden"
              >
                <Image
                  src={image.url}
                  alt={image.alt}
                  fill
                  sizes="20vw"
                  className="object-cover"
                />
              </div>
            ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="text-sm text-muted-foreground">
          {product.category.name}
        </div>
        <h1 className="text-3xl font-bold">{product.name}</h1>
        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-semibold">{formatMoney(price)}</span>
          {product.salePrice && (
            <span className="text-muted-foreground line-through">
              {formatMoney(product.listPrice)}
            </span>
          )}
        </div>
        <p className="text-muted-foreground">{product.description}</p>

        <div className="text-sm space-y-1">
          <div>
            SKU：<span className="font-mono">{product.sku}</span>
          </div>
          <div>
            庫存：
            <span className={inventory.totalStock === 0 ? "text-destructive" : ""}>
              {inventory.totalStock > 0 ? `${inventory.totalStock} 件` : "缺貨"}
            </span>
            {inventory.backorderAllowed && (
              <span className="ml-2 text-muted-foreground">（可預購）</span>
            )}
          </div>
          <div>
            倉庫：
            {inventory.buckets.map((b) => (
              <span key={b.warehouseId} className="ml-2 text-muted-foreground">
                {b.location} ({b.available})
              </span>
            ))}
          </div>
          <div>
            評分：★ {product.ratingAverage.toFixed(1)}（{product.ratingCount} 則）
          </div>
          {favorite.isFavorited && (
            <div className="text-primary">♥ 你已收藏</div>
          )}
        </div>

        {product.pricingTiers.length > 1 && (
          <div className="border rounded p-3 text-sm">
            <div className="font-medium mb-2">量大價優</div>
            <ul className="space-y-1 text-muted-foreground">
              {product.pricingTiers.map((tier) => (
                <li key={tier.minQty}>
                  ≥ {tier.minQty} 件：{formatMoney({ amount: tier.unitPrice, currency: price.currency })}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="md:col-span-2 space-y-4">
        <h2 className="text-xl font-semibold">熱門評論 (前 5 則 / 共 {reviews.total})</h2>
        {reviews.items.length === 0 ? (
          <p className="text-muted-foreground">尚無評論。</p>
        ) : (
          <ul className="space-y-3">
            {reviews.items.map((review) => (
              <li key={review.id}>
                <Card>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{review.title}</span>
                      <span>★ {review.rating}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.body}</p>
                    <div className="text-xs text-muted-foreground">
                      {review.userDisplayName}
                      {review.isVerifiedPurchase && " · 已驗證購買"}
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      {recommendations.length > 0 && (
        <section className="md:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold">你可能也喜歡</h2>
          <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recommendations.map((rec) => (
              <li key={rec.id}>
                <Link
                  href={`/products/${rec.slug}`}
                  className="block group focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  <Card className="overflow-hidden">
                    <div className="aspect-square relative bg-muted">
                      {rec.imageUrl && (
                        <Image
                          src={rec.imageUrl}
                          alt={rec.name}
                          fill
                          sizes="25vw"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <CardContent className="p-2 text-sm">
                      <div className="line-clamp-2 min-h-[2.5rem]">{rec.name}</div>
                      <div className="font-semibold">
                        {formatMoney(rec.listPrice)}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
