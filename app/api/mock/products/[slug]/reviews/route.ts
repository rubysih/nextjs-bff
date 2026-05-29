import { NextResponse, type NextRequest } from "next/server";
import { getProductBySlug, listReviewsByProductId } from "@/mocks/handlers";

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
  const limit = Number(request.nextUrl.searchParams.get("limit") ?? "5");
  const result = listReviewsByProductId(productResult.body.product_id, limit);
  return NextResponse.json(result.body, { status: result.status });
}
