"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function RevalidateButton() {
  const [secret, setSecret] = useState("");
  const [slug, setSlug] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const trigger = () => {
    startTransition(async () => {
      setMessage(null);
      const res = await fetch("/api/revalidate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          secret,
          slug: slug || undefined,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { revalidated?: string[]; message?: string }
        | null;
      if (!res.ok) {
        setMessage(`錯誤：${data?.message ?? res.status}`);
        return;
      }
      setMessage(`已 revalidate：${data?.revalidated?.join(", ") ?? ""}`);
    });
  };

  return (
    <div className="border rounded p-4 space-y-3 text-sm">
      <div className="font-medium">on-demand revalidate（demo）</div>
      <p className="text-muted-foreground text-xs">
        模擬後端 webhook 通知商品更新。輸入 secret 與選填的 slug，按下會
        revalidate 對應 tag。secret 預設為 <code>dev-revalidate-secret</code>。
      </p>
      <div className="space-y-2">
        <Input
          placeholder="secret"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
        />
        <Input
          placeholder="slug（留空則 revalidate products:list）"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />
        <Button onClick={trigger} disabled={pending} className="w-full">
          {pending ? "處理中…" : "觸發 revalidate"}
        </Button>
      </div>
      {message && <div className="text-xs">{message}</div>}
    </div>
  );
}
