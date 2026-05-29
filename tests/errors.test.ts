import { describe, expect, it } from "vitest";
import {
  AppError,
  ErrorCode,
  normalizeUpstreamError,
} from "@/lib/bff/errors";

describe("AppError envelope", () => {
  it("includes code, message, fields and traceId", () => {
    const err = new AppError({
      code: ErrorCode.VALIDATION,
      message: "bad",
      fields: [{ field: "email", message: "invalid" }],
      traceId: "trace-1",
    });
    expect(err.toEnvelope()).toEqual({
      code: "VALIDATION",
      message: "bad",
      fields: [{ field: "email", message: "invalid" }],
      traceId: "trace-1",
    });
  });

  it("derives status from code by default", () => {
    expect(new AppError({ code: ErrorCode.NOT_FOUND, message: "" }).status).toBe(
      404,
    );
    expect(
      new AppError({ code: ErrorCode.UNAUTHORIZED, message: "" }).status,
    ).toBe(401);
    expect(
      new AppError({ code: ErrorCode.OUT_OF_STOCK, message: "" }).status,
    ).toBe(422);
    expect(new AppError({ code: ErrorCode.UPSTREAM, message: "" }).status).toBe(
      502,
    );
  });

  it("auto-generates a traceId when none supplied", () => {
    const err = new AppError({ code: ErrorCode.UNKNOWN, message: "x" });
    expect(err.traceId).toMatch(/.+/);
  });
});

describe("normalizeUpstreamError", () => {
  it("maps known statuses to ErrorCode", () => {
    expect(normalizeUpstreamError(404, { message: "missing" }, "t").code).toBe(
      ErrorCode.NOT_FOUND,
    );
    expect(normalizeUpstreamError(401, {}, "t").code).toBe(
      ErrorCode.UNAUTHORIZED,
    );
    expect(normalizeUpstreamError(422, {}, "t").code).toBe(
      ErrorCode.OUT_OF_STOCK,
    );
    expect(normalizeUpstreamError(503, {}, "t").code).toBe(ErrorCode.UPSTREAM);
  });

  it("prefers backend-supplied code hint when valid", () => {
    expect(
      normalizeUpstreamError(500, { code: "OUT_OF_STOCK" }, "t").code,
    ).toBe(ErrorCode.OUT_OF_STOCK);
  });

  it("accepts varied shapes for message extraction", () => {
    expect(normalizeUpstreamError(500, { error: "boom" }, "t").message).toBe(
      "boom",
    );
    expect(normalizeUpstreamError(500, { message: "nope" }, "t").message).toBe(
      "nope",
    );
    expect(
      normalizeUpstreamError(
        500,
        { errors: [{ field: "x", message: "bad" }] },
        "t",
      ).message,
    ).toBe("bad");
  });

  it("preserves the traceId argument", () => {
    expect(normalizeUpstreamError(500, {}, "t-99").traceId).toBe("t-99");
  });
});
