"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { savePromo, type SaveState } from "@/app/(admin)/admin/discounts/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PromoDraft = {
  code: string;
  description: string;
  type: "FIXED" | "PERCENT";
  value: number;
  maxDiscount: number | null;
  minSubtotal: number;
  usageLimit: number | null;
  isActive: boolean;
  startsAt: string; // YYYY-MM-DD or ""
  endsAt: string;
};

export function PromoEditor({ initial, isNew }: { initial: PromoDraft; isNew: boolean }) {
  const router = useRouter();
  const [state, action] = useFormState<SaveState, FormData>(savePromo, null);
  const [type, setType] = useState(initial.type);

  useEffect(() => {
    if (state?.ok) router.replace("/admin/discounts");
  }, [state, router]);

  return (
    <form action={action} className="bg-paper border border-line p-5 lg:p-7 mb-8">
      <input type="hidden" name="original" value={isNew ? "" : initial.code} />
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-2xl tracking-tight">
          {isNew ? "Diskon baru" : `Edit ${initial.code}`}
        </h2>
        <Link href="/admin/discounts" className="inline-flex min-h-11 items-center text-sm text-ink-soft hover:text-ink">
          Batal
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-5">
        <Field label="Kode" hint="Huruf/angka, otomatis kapital">
          <input name="code" required defaultValue={initial.code} className={inputCls + " uppercase tracking-wide"} />
        </Field>
        <Field label="Deskripsi" className="md:col-span-1 xl:col-span-3">
          <input name="description" defaultValue={initial.description} className={inputCls} />
        </Field>

        <Field label="Jenis">
          <div className="flex h-11 border border-line" role="radiogroup">
            {(["FIXED", "PERCENT"] as const).map((t) => (
              <label
                key={t}
                className={cn(
                  "flex-1 inline-flex items-center justify-center text-sm cursor-pointer transition-colors",
                  type === t ? "bg-ink text-paper" : "hover:bg-bone",
                )}
              >
                <input
                  type="radio"
                  name="type"
                  value={t}
                  checked={type === t}
                  onChange={() => setType(t)}
                  className="sr-only"
                />
                {t === "FIXED" ? "Potongan Rp" : "Persen %"}
              </label>
            ))}
          </div>
        </Field>
        <Field label={type === "FIXED" ? "Potongan (Rp)" : "Diskon (%)"}>
          <input
            name="value"
            required
            inputMode="numeric"
            defaultValue={initial.value || ""}
            className={inputCls + " tabular-nums"}
          />
        </Field>
        {type === "PERCENT" && (
          <Field label="Maks. potongan (Rp)" hint="Kosongkan bila tanpa batas">
            <input name="maxDiscount" inputMode="numeric" defaultValue={initial.maxDiscount ?? ""} className={inputCls + " tabular-nums"} />
          </Field>
        )}
        <Field label="Min. belanja (Rp)" hint="Subtotal produk, sebelum ongkir">
          <input name="minSubtotal" inputMode="numeric" defaultValue={initial.minSubtotal || ""} className={inputCls + " tabular-nums"} />
        </Field>

        <Field label="Kuota pemakaian" hint="Kosongkan bila tanpa batas">
          <input name="usageLimit" inputMode="numeric" defaultValue={initial.usageLimit ?? ""} className={inputCls + " tabular-nums"} />
        </Field>
        <Field label="Mulai" hint="Opsional, WIB">
          <input type="date" name="startsAt" defaultValue={initial.startsAt} className={inputCls} />
        </Field>
        <Field label="Berakhir" hint="Opsional, sampai 23.59 WIB">
          <input type="date" name="endsAt" defaultValue={initial.endsAt} className={inputCls} />
        </Field>
        <label className="flex items-center gap-3 self-end h-11 text-sm cursor-pointer">
          <input type="checkbox" name="isActive" defaultChecked={initial.isActive} className="h-4 w-4 accent-[var(--brand)]" />
          Aktif
        </label>
      </div>

      <div className="mt-7 flex items-center gap-4">
        <SubmitButton />
        {state && (
          <p role="status" className={cn("text-sm", state.ok ? "text-ink-muted" : "text-brand")}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

const inputCls =
  "h-11 w-full border border-line bg-transparent px-3 text-sm text-ink outline-none focus:border-brand transition-colors";

function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="block text-[11px] uppercase tracking-[0.18em] text-ink-soft font-medium mb-1.5">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="md" variant="primary" disabled={pending}>
      {pending ? "Menyimpan…" : "Simpan"}
    </Button>
  );
}
