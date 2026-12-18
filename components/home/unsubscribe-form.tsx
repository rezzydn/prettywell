"use client";

import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { unsubscribeNewsletter, type UnsubscribeState } from "@/app/(shop)/newsletter/actions";

export function UnsubscribeForm({ token, email }: { token: string; email: string }) {
  const [state, action] = useFormState<UnsubscribeState, FormData>(unsubscribeNewsletter, null);

  if (state?.done) {
    return (
      <div role="status">
        <h1 className="font-display text-4xl tracking-tight">Sudah berhenti</h1>
        <p className="mt-3 text-ink-muted">
          {email} tidak akan menerima newsletter lagi. Pesanan dan akunmu tidak terpengaruh.
        </p>
        <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-brand px-6 text-sm font-medium text-paper hover:bg-brand-ink">
          Ke beranda
        </Link>
      </div>
    );
  }

  return (
    <form action={action}>
      <input type="hidden" name="token" value={token} />
      <h1 className="font-display text-4xl tracking-tight">Berhenti berlangganan?</h1>
      <p className="mt-3 text-ink-muted">
        {email} tidak akan menerima tips dan promo bulanan lagi. Pesanan dan akunmu tidak terpengaruh.
      </p>
      {state?.error && (
        <p role="alert" className="mt-4 text-sm text-brand">
          {state.error}
        </p>
      )}
      <Submit />
      <div className="mt-4">
        <Link href="/" className="text-sm text-ink-soft link-underline hover:text-ink">
          Tetap berlangganan
        </Link>
      </div>
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-paper hover:bg-brand-ink disabled:opacity-60"
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      Ya, berhenti berlangganan
    </button>
  );
}
