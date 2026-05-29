import type { ReactNode } from "react";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">
      <aside className="text-sm space-y-2">
        <div className="font-semibold mb-2">我的帳戶</div>
        <nav className="flex flex-col gap-1 text-muted-foreground">
          <a href="/orders" className="hover:text-foreground">
            訂單
          </a>
          <a href="/profile" className="hover:text-foreground">
            個人資料
          </a>
        </nav>
      </aside>
      <div>{children}</div>
    </div>
  );
}
