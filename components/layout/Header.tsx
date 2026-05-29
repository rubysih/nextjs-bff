import Link from "next/link";

const NAV_ITEMS = [
  { href: "/products", label: "商品" },
  { href: "/cart", label: "購物車" },
  { href: "/orders", label: "訂單" },
  { href: "/login", label: "登入" },
];

export function Header() {
  return (
    <header className="border-b">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-semibold tracking-tight">
          Next BFF Shop
        </Link>
        <nav aria-label="主導覽" className="flex items-center gap-6 text-sm">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
