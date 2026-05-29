import { AppError, type ErrorEnvelope, makeTraceId } from "./errors";

/**
 * 用在 error.tsx 中。Next.js 把丟到 server 的 Error 物件 strip 成單純的 message + digest，
 * 但 AppError 有額外屬性會在序列化時掉。為了讓 error boundary 能顯示帶 traceId 與 code 的訊息，
 * BFF 在 throw AppError 時會把 envelope 序列化進 message 字串，error.tsx 再把它 parse 回來。
 */
const ENVELOPE_TAG = "[APP_ERROR_ENVELOPE]";

export function stringifyEnvelope(error: AppError): string {
  return `${ENVELOPE_TAG}${JSON.stringify(error.toEnvelope())}`;
}

export function tryParseEnvelope(message: string): ErrorEnvelope | null {
  if (!message.startsWith(ENVELOPE_TAG)) return null;
  try {
    return JSON.parse(message.slice(ENVELOPE_TAG.length)) as ErrorEnvelope;
  } catch {
    return null;
  }
}

export function ensureEnvelopeFromUnknown(err: unknown): ErrorEnvelope {
  if (err instanceof Error) {
    const parsed = tryParseEnvelope(err.message);
    if (parsed) return parsed;
    return {
      code: "UNKNOWN",
      message: err.message || "未知錯誤",
      traceId: makeTraceId(),
    } as ErrorEnvelope;
  }
  return {
    code: "UNKNOWN",
    message: String(err),
    traceId: makeTraceId(),
  } as ErrorEnvelope;
}
