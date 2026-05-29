import { NextResponse, type NextRequest } from "next/server";
import { findUserById } from "@/mocks/handlers";

export async function GET(request: NextRequest) {
  const userId = request.headers.get("x-mock-user-id");
  if (!userId) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", message: "missing user id" },
      { status: 401 },
    );
  }
  const user = findUserById(userId);
  if (!user) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "user not found" },
      { status: 404 },
    );
  }
  return NextResponse.json({
    user_id: user.user_id,
    email: user.email,
    display_name: user.display_name,
    created_at: user.created_at,
  });
}
