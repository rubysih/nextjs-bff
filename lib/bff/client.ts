import { cookies, headers } from "next/headers";
import { AppError, ErrorCode, makeTraceId, normalizeUpstreamError } from "./errors";

interface BffFetchOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  next?: { revalidate?: number | false; tags?: string[] };
  cache?: RequestCache;
}

const TOKEN_COOKIE = "token";
const USER_ID_COOKIE = "user_id";

async function getBaseUrl(): Promise<string> {
  // 顯式設定優先（部署 / 跨服務場景）
  const explicit =
    process.env.MOCK_API_BASE_URL ?? process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  // 從 request headers 推 origin —— 同源 Route Handler 不必硬寫 port。
  // 注意：呼叫 headers() 會 opt-in 動態渲染，所以只在沒有顯式 base URL 時 fallback。
  try {
    const headerStore = await headers();
    const host = headerStore.get("host");
    const proto =
      headerStore.get("x-forwarded-proto") ??
      (host?.includes("localhost") ? "http" : "https");
    if (host) return `${proto}://${host}`;
  } catch {
    // headers() 不在 request context 中 → fallback。
  }

  return "http://localhost:3000";
}

async function resolveUrl(path: string): Promise<string> {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const base = await getBaseUrl();
  const prefix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${prefix}`;
}

/**
 * BFF 對外 fetch 的基礎入口。
 * - 不主動呼叫 cookies() —— 若呼叫者要附 token，請改用 bffFetchAuthed。
 *   這樣 ISR 路由（不需 user context）才能被靜態生成。
 * - 統一錯誤處理：非 2xx 都包成 AppError 並帶 traceId。
 * - 透傳 Next.js 的 next.revalidate / next.tags / cache 給 fetch。
 */
export async function bffFetch<T>(
  path: string,
  options: BffFetchOptions = {},
): Promise<T> {
  const traceId = makeTraceId();
  const url = await resolveUrl(path);

  const headers: Record<string, string> = {
    accept: "application/json",
    "x-trace-id": traceId,
    ...options.headers,
  };

  if (options.body !== undefined) {
    headers["content-type"] = headers["content-type"] ?? "application/json";
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      next: options.next,
      cache: options.cache,
    });
  } catch (cause) {
    throw new AppError({
      code: ErrorCode.UPSTREAM,
      message: `fetch failed: ${(cause as Error)?.message ?? "unknown"}`,
      traceId,
      cause,
    });
  }

  const text = await response.text();
  const data = text ? safeJsonParse(text) : null;

  if (!response.ok) {
    throw normalizeUpstreamError(response.status, data, traceId);
  }

  return data as T;
}

/**
 * 從 httpOnly cookie 讀 token + user_id 回傳 header dict。
 * 呼叫此函式會 opt-in 動態渲染（因為使用 cookies()），請只在需要 user context 時呼叫。
 */
export async function getAuthHeaders(): Promise<Record<string, string>> {
  const cookieStore = await cookies();
  const token = cookieStore.get(TOKEN_COOKIE)?.value;
  const userId = cookieStore.get(USER_ID_COOKIE)?.value;
  const headers: Record<string, string> = {};
  if (token) headers.authorization = `Bearer ${token}`;
  if (userId) headers["x-mock-user-id"] = userId;
  return headers;
}

/**
 * bffFetch 的 authed 版本：自動從 cookie 取 token attach 到 Authorization。
 * 這會 opt-in 動態渲染，請只在需要 user context 的 service / route 呼叫。
 */
export async function bffFetchAuthed<T>(
  path: string,
  options: BffFetchOptions = {},
): Promise<T> {
  const authHeaders = await getAuthHeaders();
  return bffFetch<T>(path, {
    ...options,
    headers: { ...authHeaders, ...options.headers },
  });
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
