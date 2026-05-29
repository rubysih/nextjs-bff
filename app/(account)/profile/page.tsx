import { getSessionUser } from "@/lib/bff/auth/session";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getSessionUser();
  if (!session) return null;
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold mb-4">個人資料</h1>
      <dl className="text-sm space-y-1">
        <div className="flex gap-2">
          <dt className="text-muted-foreground w-24">姓名</dt>
          <dd>{session.name}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-muted-foreground w-24">Email</dt>
          <dd>{session.email}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-muted-foreground w-24">User ID</dt>
          <dd className="font-mono text-xs">{session.sub}</dd>
        </div>
      </dl>
    </section>
  );
}
