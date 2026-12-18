"use client";

import { useState, useTransition } from "react";
import { Check, Copy, KeyRound, Loader2, MailCheck, Sparkles } from "lucide-react";
import { createResetLink, setInnerCircle, verifyCustomerEmail } from "@/app/(admin)/admin/customers/actions";
import { cn } from "@/lib/utils";

/** Per-account actions on the Pelanggan list. */
export function MemberActions({ id, innerCircle, verified, email }: { id: string; innerCircle: boolean; verified: boolean; email: string }) {
  const [pending, start] = useTransition();
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const btn = "inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-[12px] text-ink-muted transition-colors hover:bg-bone hover:text-ink disabled:opacity-50";

  return (
    <div className="mt-2 space-y-2">
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (!innerCircle && !window.confirm("Jadikan member ini Inner Circle? Benefit Inner Circle langsung berlaku di checkout.")) return;
            start(() => setInnerCircle(id, !innerCircle));
          }}
          className={cn(btn, innerCircle && "border-ink bg-ink text-paper hover:bg-ink/90 hover:text-paper")}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          {innerCircle ? "Inner Circle ✓" : "Jadikan Inner Circle"}
        </button>
        {!verified && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (!window.confirm(`Tandai ${email} sudah terkonfirmasi? Lakukan hanya kalau kamu yakin email itu milik member ini (misalnya dia chat dari kontak yang sama). Pesanan tamu dengan email ini akan ikut tercatat di akunnya.`)) return;
              start(() => verifyCustomerEmail(id));
            }}
            className={btn}
          >
            <MailCheck className="h-3.5 w-3.5" aria-hidden />
            Konfirmasi email
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              setError(null);
              setCopied(false);
              const res = await createResetLink(id);
              if (res.ok) setLink(res.url);
              else setError(res.message);
            })
          }
          className={btn}
        >
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <KeyRound className="h-3.5 w-3.5" aria-hidden />}
          Link reset password
        </button>
      </div>
      {link && (
        <div className="max-w-md rounded-md border border-line bg-bone/40 p-2.5 text-[12px]">
          <div className="text-ink-muted">Kirim link ini ke member lewat WhatsApp. Berlaku 24 jam, sekali pakai.</div>
          <div className="mt-1.5 flex items-center gap-2">
            <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Link reset password" className="h-8 min-w-0 flex-1 border border-line bg-paper px-2 text-[12px]" />
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true))}
              className="inline-flex h-8 items-center gap-1 rounded-md bg-ink px-2.5 text-paper"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
              {copied ? "Tersalin" : "Salin"}
            </button>
          </div>
        </div>
      )}
      {error && <div className="text-[12px] text-brand">{error}</div>}
    </div>
  );
}
