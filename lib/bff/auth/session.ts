import { cookies } from "next/headers";
import { verifyMockJwt, type MockJwtPayload } from "./jwt";

export const TOKEN_COOKIE = "token";
export const USER_ID_COOKIE = "user_id";

export async function getSessionUser(): Promise<MockJwtPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(TOKEN_COOKIE)?.value;
  if (!token) return null;
  return verifyMockJwt(token);
}
