"use client";

import { Button } from "@/components/ui/button";

export interface ErrorViewProps {
  title?: string;
  message: string;
  code?: string;
  traceId?: string;
  fields?: Array<{ field: string; message: string }>;
  reset?: () => void;
}

export function ErrorView({
  title = "發生錯誤",
  message,
  code,
  traceId,
  fields,
  reset,
}: ErrorViewProps) {
  return (
    <div className="max-w-lg mx-auto py-12 text-center space-y-4">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{message}</p>
      {fields && fields.length > 0 && (
        <ul className="text-sm text-destructive">
          {fields.map((f) => (
            <li key={f.field}>
              <span className="font-mono">{f.field}</span>: {f.message}
            </li>
          ))}
        </ul>
      )}
      <div className="text-xs text-muted-foreground space-x-3">
        {code && (
          <span>
            錯誤代碼：<span className="font-mono">{code}</span>
          </span>
        )}
        {traceId && (
          <span>
            traceId：<span className="font-mono">{traceId}</span>
          </span>
        )}
      </div>
      {reset && (
        <Button variant="outline" onClick={reset}>
          重新整理
        </Button>
      )}
    </div>
  );
}
