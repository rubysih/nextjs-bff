import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { code: "VALIDATION", message: "請傳入 JSON body" },
      { status: 400 },
    );
  }
  const { secret, tag, slug } = (payload ?? {}) as {
    secret?: string;
    tag?: string;
    slug?: string;
  };

  const expected = process.env.REVALIDATE_SECRET;
  if (!expected || secret !== expected) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "invalid secret" },
      { status: 401 },
    );
  }

  const revalidated: string[] = [];

  if (slug) {
    revalidateTag(`product:${slug}`, "max");
    revalidated.push(`product:${slug}`);
  }
  if (tag) {
    revalidateTag(tag, "max");
    revalidated.push(tag);
  }
  if (!slug && !tag) {
    revalidateTag("products:list", "max");
    revalidated.push("products:list");
  }

  return NextResponse.json({ ok: true, revalidated });
}
