import { NextResponse } from "next/server";
import {
  getProductBySlug,
  getRecommendationsByProductId,
} from "@/mocks/handlers";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const productResult = getProductBySlug(slug);
  if (productResult.status !== 200 || !("product_id" in productResult.body)) {
    return NextResponse.json(productResult.body, {
      status: productResult.status,
    });
  }
  const result = getRecommendationsByProductId(productResult.body.product_id);
  return NextResponse.json(result.body, { status: result.status });
}
