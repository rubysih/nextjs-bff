"use client";

import { useEffect } from "react";
import { ErrorView } from "@/components/ErrorView";
import { ensureEnvelopeFromUnknown } from "@/lib/bff/error-utils";

export default function ProductDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[product-detail error]", error);
  }, [error]);
  const envelope = ensureEnvelopeFromUnknown(error);
  return (
    <ErrorView
      title="無法載入商品詳情"
      message={envelope.message}
      code={envelope.code}
      traceId={error.digest ?? envelope.traceId}
      fields={envelope.fields}
      reset={reset}
    />
  );
}
