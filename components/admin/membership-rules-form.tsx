"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Check, Loader2, Save } from "lucide-react";
import { saveMembershipRules, type RulesSaveState } from "@/app/(admin)/admin/settings/actions";
import type { MembershipRules } from "@/lib/membership";
import { cn } from "@/lib/utils";

const input =
  "w-full h-10 px-3 bg-paper border border-line text-[13px] tabular-nums focus:outline-none focus:border-ink/30 transition-colors";

/** Discounts and thresholds for each tier. The /membership page text is edited separately in Halaman. */
export function MembershipRulesForm({ initial }: { initial: MembershipRules }) {
  const [state, action] = useFormState<RulesSaveState, FormData>(saveMembershipRules, null);
  const r = state?.ok && state.rules ? state.rules : initial;
  return (
    <form action={action} className="space-y-6" key={state?.at ?? "rules"}>
      <Tier name="Teman" how="Otomatis saat daftar">
        <Num name="temanPct" label="Diskon pembelian pertama (%)" value={r.teman.firstOrderPct} />
      </Tier>
      <Tier name="Loyal" how="Otomatis setelah sejumlah pembelian">
        <Num name="loyalMin" label="Setelah berapa pembelian" value={r.loyal.minOrders} />
        <Num name="loyalPct" label="Diskon semua produk (%)" value={r.loyal.pct} />
        <Num name="loyalShip" label="Gratis ongkir mulai belanja (Rp)" value={r.loyal.freeShipMin} hint="Kosongkan = tanpa gratis ongkir. 0 = selalu gratis." />
      </Tier>
      <Tier name="Inner Circle" how="Dipilih tim dari halaman Pelanggan">
        <Num name="innerPct" label="Diskon semua produk (%)" value={r.inner.pct} />
        <Num name="innerShip" label="Gratis ongkir mulai belanja (Rp)" value={r.inner.freeShipMin} hint="Kosongkan = tanpa gratis ongkir. 0 = selalu gratis." />
      </Tier>
      <p className="text-[12px] text-ink-soft">
        Di checkout, member dapat benefit tingkatnya atau kode promo, mana yang lebih hemat, tidak keduanya. Teks di halaman
        /membership diubah lewat Halaman → Membership; samakan angkanya di sana.
      </p>
      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
        <SaveButton />
        {state && (
          <span role={state.ok ? "status" : "alert"} className={cn("inline-flex items-center gap-1.5 text-[13px]", state.ok ? "text-ink-muted" : "text-brand")}>
            {state.ok && <Check className="h-3.5 w-3.5 text-brand" aria-hidden />}
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}

function Tier({ name, how, children }: { name: string; how: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid grid-cols-1 gap-4 border-b border-line pb-6 md:grid-cols-[160px_1fr]">
      <legend className="sr-only">{name}</legend>
      <div>
        <div className="font-display text-[17px] tracking-tight">{name}</div>
        <div className="mt-0.5 text-[12px] text-ink-soft">{how}</div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{children}</div>
    </fieldset>
  );
}

function Num({ name, label, value, hint }: { name: string; label: string; value: number | null; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-ink-soft">{label}</span>
      <input name={name} inputMode="numeric" defaultValue={value ?? ""} className={input} />
      {hint && <span className="mt-1.5 block text-[11px] text-ink-soft">{hint}</span>}
    </label>
  );
}

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex h-9 items-center gap-1.5 bg-brand px-4 text-[13px] text-paper transition-colors hover:bg-brand-ink disabled:opacity-60">
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="h-3.5 w-3.5" aria-hidden />}
      {pending ? "Menyimpan…" : "Simpan aturan"}
    </button>
  );
}
