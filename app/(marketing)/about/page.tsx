import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "關於專案",
  description: "Next.js BFF 架構電商練習站的設計理念。",
};

export default function AboutPage() {
  return (
    <article className="prose max-w-2xl mx-auto py-8">
      <h1>關於本專案</h1>
      <p>
        這是一個 Next.js 15 App Router + BFF 架構的練習作品，刻意把後端做得很「髒」
        （snake_case、巢狀、含敏感欄位），由 BFF 層轉換給乾淨的 Server Component 使用。
      </p>
      <h2>解決的痛點</h2>
      <ul>
        <li>純 CSR 商品頁 SEO 死亡 → ISR + JSON-LD</li>
        <li>前後端資料格式不一致 → BFF mapper</li>
        <li>商品詳情頁瀑布請求 → BFF aggregator（Promise.all）</li>
        <li>敏感欄位 / Token 外洩 → 白名單 + httpOnly cookie</li>
        <li>Cache 策略各自為政 → tag-based revalidation</li>
        <li>後端錯誤格式百百種 → 統一 AppError envelope</li>
      </ul>
    </article>
  );
}
