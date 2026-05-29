export function Footer() {
  return (
    <footer className="border-t mt-12">
      <div className="container mx-auto px-4 py-6 text-sm text-muted-foreground flex items-center justify-between">
        <span>© {new Date().getFullYear()} Next BFF Shop — demo project</span>
        <span className="text-xs">Next.js 16 · App Router · BFF</span>
      </div>
    </footer>
  );
}
