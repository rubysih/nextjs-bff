import { NextResponse } from "next/server";
import { getProductBySlug } from "@/mocks/handlers";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const result = getProductBySlug(slug);
  return NextResponse.json(result.body, { status: result.status });
}
