import { NextResponse, type NextRequest } from "next/server";
import { listProducts } from "@/mocks/handlers";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const result = listProducts({
    page: searchParams.get("page")
      ? Number(searchParams.get("page"))
      : undefined,
    pageSize: searchParams.get("page_size")
      ? Number(searchParams.get("page_size"))
      : undefined,
    category: searchParams.get("category") ?? undefined,
    q: searchParams.get("q") ?? undefined,
  });
  return NextResponse.json(result.body, { status: result.status });
}
