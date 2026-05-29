"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { placeOrder } from "@/app/(shop)/checkout/actions";

export function CheckoutForm() {
  const [pending, startTransition] = useTransition();

  const onSubmit = () => {
    startTransition(async () => {
      // Demo 用固定 line items，實際應從購物車 store 取
      await placeOrder({
        items: [{ slug: "demo-product", quantity: 1 }],
      });
    });
  };

  return (
    <form
      action={onSubmit}
      className="space-y-3 border rounded p-4 text-sm"
    >
      <div>
        <div className="font-medium mb-1">demo-product × 1</div>
        <div className="text-muted-foreground">小計：NT$ 1,000</div>
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "處理中…" : "下單"}
      </Button>
    </form>
  );
}
