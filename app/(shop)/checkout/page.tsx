import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { getSessionUser } from "@/lib/bff/auth/session";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await getSessionUser();
  if (!session) {
    redirect("/login?next=/checkout");
  }
  return (
    <section className="max-w-md mx-auto space-y-4 py-4">
      <h1 className="text-2xl font-semibold">結帳</h1>
      <p className="text-sm text-muted-foreground">
        Demo：按下「下單」會呼叫 mock checkout，永遠回 422 OUT_OF_STOCK，
        以示範錯誤標準化從 BFF 一路傳到 error boundary。
      </p>
      <CheckoutForm />
    </section>
  );
}
