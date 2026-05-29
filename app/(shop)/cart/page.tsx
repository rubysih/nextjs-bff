"use client";

export default function CartPage() {
  return (
    <section>
      <h1 className="text-2xl font-semibold mb-4">購物車</h1>
      <p className="text-muted-foreground">
        購物車為 CSR（client-side rendered），Phase 6 接上 zustand 與 localStorage。
      </p>
    </section>
  );
}
