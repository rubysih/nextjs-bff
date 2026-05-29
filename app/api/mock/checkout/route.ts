import { NextResponse } from "next/server";

// Mock：永遠回庫存不足，用來示範錯誤標準化。
export async function POST() {
  return NextResponse.json(
    {
      code: "OUT_OF_STOCK",
      message: "其中一個商品庫存不足，請調整數量後重試",
      fields: [{ field: "line_items", message: "stock exhausted" }],
    },
    { status: 422 },
  );
}
