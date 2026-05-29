"use client";

import { ErrorView } from "@/components/ErrorView";
import { ensureEnvelopeFromUnknown } from "@/lib/bff/error-utils";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const envelope = ensureEnvelopeFromUnknown(error);
  return (
    <html lang="zh-Hant">
      <body>
        <ErrorView
          title="系統發生未預期的錯誤"
          message={envelope.message}
          code={envelope.code}
          traceId={error.digest ?? envelope.traceId}
          fields={envelope.fields}
          reset={reset}
        />
      </body>
    </html>
  );
}
