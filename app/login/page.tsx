import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/bff/auth/session";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSeed } from "@/mocks/data/seed";

interface PageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({ searchParams }: PageProps) {
  const session = await getSessionUser();
  const sp = await searchParams;
  if (session) {
    redirect(sp.next ?? "/orders");
  }
  const defaultEmail = getSeed().users[0]?.email;

  return (
    <section className="max-w-sm mx-auto py-8 space-y-4">
      <h1 className="text-2xl font-semibold">登入</h1>
      <p className="text-sm text-muted-foreground">
        Demo seed 中隨機一位 user 可用。預填的 email 即為其中一位。
      </p>
      <Suspense fallback={null}>
        <LoginForm defaultEmail={defaultEmail} />
      </Suspense>
    </section>
  );
}
