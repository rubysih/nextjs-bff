import { getSeed } from "@/mocks/data/seed";
import type { RawUser } from "@/types/api";
import type { MockResult } from "@/mocks/handlers/products";

export interface LoginInput {
  email: string;
  password: string;
}

export function authenticate(
  input: LoginInput,
): MockResult<{ user_id: string; email: string; display_name: string }> {
  const { users } = getSeed();
  // Mock：信任 demo seed 中所有 user 的 password 都是 "password"。
  const user = users.find(
    (u) => u.email.toLowerCase() === input.email.toLowerCase(),
  );
  if (!user || input.password !== "password") {
    return {
      status: 401,
      body: { code: "UNAUTHORIZED", message: "invalid credentials" },
    };
  }
  return {
    status: 200,
    body: {
      user_id: user.user_id,
      email: user.email,
      display_name: user.display_name,
    },
  };
}

export function findUserById(userId: string): RawUser | undefined {
  return getSeed().users.find((u) => u.user_id === userId);
}

export function getFavoriteStatus(productId: string, userId: string | null) {
  // Mock：用 product_id + user_id 的 hash 決定是否最愛
  if (!userId) {
    return { product_id: productId, user_id: null, is_favorited: false };
  }
  const seed = productId.length + userId.length;
  return {
    product_id: productId,
    user_id: userId,
    is_favorited: seed % 2 === 0,
  };
}
