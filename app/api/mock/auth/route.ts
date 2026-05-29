import { NextResponse } from "next/server";
import { authenticate } from "@/mocks/handlers";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { email?: string; password?: string }
    | null;
  if (!body?.email || !body?.password) {
    return NextResponse.json(
      { code: "VALIDATION", message: "email & password required" },
      { status: 400 },
    );
  }
  const result = authenticate({ email: body.email, password: body.password });
  return NextResponse.json(result.body, { status: result.status });
}
