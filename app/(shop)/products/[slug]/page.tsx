type Params = Promise<{ slug: string }>;

export default async function ProductDetailPage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;
  return (
    <section>
      <h1 className="text-2xl font-semibold mb-4">商品詳情：{slug}</h1>
      <p className="text-muted-foreground">
        Phase 4 會接上 aggregator 與 ISR。
      </p>
    </section>
  );
}
