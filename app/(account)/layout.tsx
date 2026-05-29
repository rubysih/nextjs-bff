import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getSessionUser } from "@/lib/bff/auth/session";
import { LogoutButton } from "@/components/auth/LogoutButton";

export default async function AccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getSessionUser();
  if (!session) {
    redirect("/login?next=/orders");
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8">
      <aside className="text-sm space-y-3">
        <div>
          <div className="text-xs text-muted-foreground">已登入</div>
          <div className="font-semibold">{session.name}</div>
          <div className="text-xs text-muted-foreground break-all">
            {session.email}
          </div>
        </div>
        <nav className="flex flex-col gap-1 text-muted-foreground">
          <a href="/orders" className="hover:text-foreground">
            訂單
          </a>
          <a href="/profile" className="hover:text-foreground">
            個人資料
          </a>
        </nav>
        <LogoutButton />
      </aside>
      <div>{children}</div>
    </div>
  );
}
