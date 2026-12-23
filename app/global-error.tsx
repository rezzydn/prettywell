"use client";

import { useEffect } from "react";
import "../styles/globals.css";

/** Last resort: the root layout itself failed, so this brings its own <html> and plain styling. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app] fatal error", error);
  }, [error]);
  return (
    <html lang="id">
      <body className="min-h-dvh bg-paper text-ink antialiased">
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-6 py-16">
          <p className="text-xs uppercase tracking-[0.2em] text-brand">Prettywell</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">Website sedang bermasalah.</h1>
          <p className="mt-4 leading-relaxed text-ink-muted">
            Coba muat ulang sebentar lagi. Kalau masih gagal, hubungi kami di WhatsApp 0811 354 488.
          </p>
          <div className="mt-8 flex items-center gap-5">
            <button type="button" onClick={reset} className="inline-flex h-12 items-center rounded-full bg-brand px-6 text-sm font-medium text-paper">
              Muat ulang
            </button>
            <a href="https://wa.me/62811354488" className="text-sm underline underline-offset-4">
              Chat WhatsApp
            </a>
          </div>
          {error.digest && <p className="mt-10 text-xs text-ink-soft">Kode error: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
