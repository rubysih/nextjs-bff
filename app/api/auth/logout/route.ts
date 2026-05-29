import { NextResponse } from "next/server";
import { TOKEN_COOKIE, USER_ID_COOKIE } from "@/lib/bff/auth/session";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(TOKEN_COOKIE);
  response.cookies.delete(USER_ID_COOKIE);
  return response;
}
