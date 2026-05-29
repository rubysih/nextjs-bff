import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RevalidateButton } from "@/components/admin/RevalidateButton";

export default function HomePage() {
  return (
    <div className="max-w-3xl mx-auto py-12 space-y-10">
      <section className="text-center space-y-6">
        <h1 className="text-4xl font-bold tracking-tight">
          Next.js 16 + BFF 架構 demo 商城
        </h1>
        <p className="text-lg text-muted-foreground">
          以電商商品瀏覽站示範 Server Component、ISR、多 API 聚合、敏感欄位過濾、
          Cache 策略、Mock Auth 等核心觀念。
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button asChild>
            <Link href="/products">瀏覽商品</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/about">關於專案</Link>
          </Button>
        </div>
      </section>
      <section>
        <RevalidateButton />
      </section>
    </div>
  );
}
