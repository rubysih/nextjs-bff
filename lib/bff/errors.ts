export const ErrorCode = {
  UNAUTHORIZED: "UNAUTHORIZED",
  NOT_FOUND: "NOT_FOUND",
  VALIDATION: "VALIDATION",
  UPSTREAM: "UPSTREAM",
  OUT_OF_STOCK: "OUT_OF_STOCK",
  UNKNOWN: "UNKNOWN",
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export interface ErrorEnvelope {
  code: ErrorCode;
  message: string;
  fields?: Array<{ field: string; message: string }>;
  traceId: string;
}

interface AppErrorInit {
  code: ErrorCode;
  message: string;
  status?: number;
  fields?: Array<{ field: string; message: string }>;
  traceId?: string;
  cause?: unknown;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly fields?: Array<{ field: string; message: string }>;
  readonly traceId: string;

  constructor(init: AppErrorInit) {
    super(init.message, { cause: init.cause });
    this.name = "AppError";
    this.code = init.code;
    this.status = init.status ?? defaultStatusFor(init.code);
    this.fields = init.fields;
    this.traceId = init.traceId ?? makeTraceId();
  }

  toEnvelope(): ErrorEnvelope {
    return {
      code: this.code,
      message: this.message,
      fields: this.fields,
      traceId: this.traceId,
    };
  }
}

export function makeTraceId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 14);
}

function defaultStatusFor(code: ErrorCode): number {
  switch (code) {
    case ErrorCode.UNAUTHORIZED:
      return 401;
    case ErrorCode.NOT_FOUND:
      return 404;
    case ErrorCode.VALIDATION:
      return 400;
    case ErrorCode.OUT_OF_STOCK:
      return 422;
    case ErrorCode.UPSTREAM:
      return 502;
    default:
      return 500;
  }
}

interface UpstreamErrorShape {
  error?: string;
  message?: string;
  code?: string;
  errors?: Array<{ field: string; message: string }>;
}

/**
 * 後端錯誤格式百百種，這裡把常見形狀統一吸收成 AppError。
 */
export function normalizeUpstreamError(
  status: number,
  raw: unknown,
  traceId: string,
): AppError {
  const shape = (raw ?? {}) as UpstreamErrorShape;
  const code = mapStatusToCode(status, shape.code);
  const message =
    shape.message ??
    shape.error ??
    (shape.errors?.[0]?.message ?? `upstream returned ${status}`);
  return new AppError({
    code,
    message,
    status,
    fields: shape.errors,
    traceId,
  });
}

function mapStatusToCode(status: number, hintedCode?: string): ErrorCode {
  if (hintedCode && hintedCode in ErrorCode) {
    return hintedCode as ErrorCode;
  }
  if (status === 401) return ErrorCode.UNAUTHORIZED;
  if (status === 404) return ErrorCode.NOT_FOUND;
  if (status === 400) return ErrorCode.VALIDATION;
  if (status === 422) return ErrorCode.OUT_OF_STOCK;
  if (status >= 500) return ErrorCode.UPSTREAM;
  return ErrorCode.UNKNOWN;
}
