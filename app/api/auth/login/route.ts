import { NextResponse } from "next/server";
import { z } from "zod";
import { authenticate } from "@/mocks/handlers";
import { signMockJwt } from "@/lib/bff/auth/jwt";
import { TOKEN_COOKIE, USER_ID_COOKIE } from "@/lib/bff/auth/session";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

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

  const parsed = loginSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION",
        message: "Email 或密碼格式錯誤",
        fields: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const result = authenticate(parsed.data);
  if (result.status !== 200 || !("user_id" in result.body)) {
    return NextResponse.json(result.body, { status: result.status });
  }

  const token = await signMockJwt({
    sub: result.body.user_id,
    email: result.body.email,
    name: result.body.display_name,
  });

  const response = NextResponse.json({ ok: true });
  const isProd = process.env.NODE_ENV === "production";
  response.cookies.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  // 額外存 user_id 給 BFF client 內部 x-mock-user-id header 使用（也 httpOnly，不會外洩）
  response.cookies.set(USER_ID_COOKIE, result.body.user_id, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return response;
}
