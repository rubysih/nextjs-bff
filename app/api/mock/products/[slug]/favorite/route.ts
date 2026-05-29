import { NextResponse, type NextRequest } from "next/server";
import { getFavoriteStatus, getProductBySlug } from "@/mocks/handlers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const productResult = getProductBySlug(slug);
  if (productResult.status !== 200 || !("product_id" in productResult.body)) {
    return NextResponse.json(productResult.body, {
      status: productResult.status,
    });
  }
  const userId = request.headers.get("x-mock-user-id");
  const result = getFavoriteStatus(productResult.body.product_id, userId);
  return NextResponse.json(result, { status: 200 });
}
