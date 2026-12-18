"use client";

import { useState, useTransition } from "react";
import { BellOff, Loader2, Trash2 } from "lucide-react";
import { adminDeleteSubscriber, adminUnsubscribe } from "@/app/(admin)/admin/newsletter/actions";

const btn =
  "inline-flex h-7 items-center gap-1.5 rounded-full border border-line px-2.5 text-[11px] text-ink-muted transition-colors hover:bg-bone hover:text-ink disabled:opacity-50";

export function SubscriberActions({ id, email, active }: { id: string; email: string; active: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = (fn: () => Promise<{ ok: true } | { ok: false; message: string }>) =>
    start(async () => {
      setError(null);
      const res = await fn();
      if (!res.ok) setError(res.message);
    });

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {pending && <Loader2 className="h-3.5 w-3.5 animate-spin text-ink-soft" aria-label="Memproses" />}
      {active && (
        <button
          type="button"
          disabled={pending}
          className={btn}
          onClick={() => {
            if (!window.confirm(`Hentikan langganan ${email}? Email ini tidak akan menerima newsletter lagi.`)) return;
            run(() => adminUnsubscribe(id));
          }}
        >
          <BellOff className="h-3.5 w-3.5" aria-hidden />
          Hentikan
        </button>
      )}
      <button
        type="button"
        disabled={pending}
        className={btn}
        onClick={() => {
          if (!window.confirm(`Hapus ${email} dari daftar selamanya? Pakai ini kalau orangnya minta datanya dihapus.`)) return;
          run(() => adminDeleteSubscriber(id));
        }}
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden />
        Hapus
      </button>
      {error && <span className="w-full text-right text-[11px] text-brand">{error}</span>}
    </div>
  );
}
