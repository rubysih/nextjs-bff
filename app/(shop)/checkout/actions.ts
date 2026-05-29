"use server";

import { bffFetchAuthed } from "@/lib/bff/client";
import { AppError, ErrorCode } from "@/lib/bff/errors";
import { stringifyEnvelope } from "@/lib/bff/error-utils";

export interface PlaceOrderInput {
  items: Array<{ slug: string; quantity: number }>;
}

/**
 * Demo Server Action：呼叫 mock /api/mock/checkout，這支永遠回 422 OUT_OF_STOCK，
 * 用來示範錯誤從後端 → BFF → 錯誤邊界一路傳到 UI 的完整流程。
 */
export async function placeOrder(input: PlaceOrderInput) {
  try {
    await bffFetchAuthed("/api/mock/checkout", {
      method: "POST",
      body: input,
      cache: "no-store",
    });
    return { ok: true } as const;
  } catch (err) {
    if (err instanceof AppError) {
      // 把 envelope 序列化到 message，讓 error.tsx 可以還原顯示
      throw new Error(stringifyEnvelope(err));
    }
    const fallback = new AppError({
      code: ErrorCode.UNKNOWN,
      message: "結帳失敗",
      cause: err,
    });
    throw new Error(stringifyEnvelope(fallback));
  }
}
