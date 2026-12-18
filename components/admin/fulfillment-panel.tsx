"use client";

import { useEffect, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Check, MessageCircle, Package, Truck, Home, type LucideIcon } from "lucide-react";
import type { Fulfillment } from "@prisma/client";
import { setFulfillment, type FulfillState } from "@/app/(admin)/admin/orders/actions";
import { COURIERS, type CourierKey } from "@/lib/couriers";
import { cn } from "@/lib/utils";

export type FulfillmentData = {
  number: string;
  fulfillment: Fulfillment;
  allowed: boolean;
  cod: boolean;
  courier: string | null;
  trackingNumber: string | null;
  packedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  /** wa.me digits of the buyer, if the phone is usable. */
  wa: string | null;
  buyerFirstName: string;
  trackUrl: string;
};

const STEPS: { key: Fulfillment; label: string; icon: LucideIcon }[] = [
  { key: "UNFULFILLED", label: "Pesanan masuk", icon: Check },
  { key: "PACKED", label: "Dikemas", icon: Package },
  { key: "SHIPPED", label: "Dikirim", icon: Truck },
  { key: "DELIVERED", label: "Sampai", icon: Home },
];

const when = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" }).format(new Date(iso))
    : null;

export function FulfillmentPanel({ d }: { d: FulfillmentData }) {
  const [state, action] = useFormState<FulfillState, FormData>(setFulfillment.bind(null, d.number), null);
  const [editing, setEditing] = useState(false);
  const level = STEPS.findIndex((s) => s.key === d.fulfillment);
  const stamps = [null, d.packedAt, d.shippedAt, d.deliveredAt];

  // Close the resi editor after a successful save.
  useEffect(() => {
    if (state?.ok) setEditing(false);
  }, [state]);

  if (!d.allowed) {
    return (
      <section className="bg-paper border border-line px-5 py-4 text-[13px] text-ink-soft">
        <h2 className="mb-1 text-[13px] font-medium text-ink">Pengiriman</h2>
        Pengiriman bisa diatur setelah pembayaran diterima.
      </section>
    );
  }

  const courierName = d.courier && d.courier in COURIERS ? COURIERS[d.courier as CourierKey].name : d.courier;
  const waText = [
    `Halo kak ${d.buyerFirstName}, pesanan Prettywell ${d.number} sudah dikirim lewat ${courierName}.`,
    `No. resi: ${d.trackingNumber}`,
    `Lacak di sini: ${d.trackUrl}`,
    d.cod ? "Siapkan uang tunai saat paket sampai ya. Terima kasih!" : "Terima kasih sudah belanja!",
  ].join("\n");

  return (
    <section aria-labelledby="ful-h" className="bg-paper border border-line">
      <h2 id="ful-h" className="border-b border-line px-5 py-3.5 text-[13px] font-medium">
        Pengiriman
      </h2>

      <ol className="grid grid-cols-4 px-3 pt-5 pb-4">
        {STEPS.map((s, i) => {
          const done = i <= level;
          const Icon = s.icon;
          return (
            <li key={s.key} className="relative flex flex-col items-center text-center">
              {i > 0 && (
                <span aria-hidden className={cn("absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2", done ? "bg-brand" : "bg-line")} />
              )}
              <span
                className={cn(
                  "relative inline-flex h-8 w-8 items-center justify-center rounded-full",
                  done ? "bg-brand text-paper" : "bg-bone text-ink-soft",
                )}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
              </span>
              <span className={cn("mt-2 text-[12px] leading-tight", done ? "font-medium text-ink" : "text-ink-soft")}>{s.label}</span>
              {stamps[i] && <span className="mt-0.5 text-[10px] leading-tight text-ink-soft tabular-nums">{when(stamps[i])}</span>}
            </li>
          );
        })}
      </ol>

      <div className="space-y-4 border-t border-line px-5 py-4">
        {d.trackingNumber && (d.fulfillment === "SHIPPED" || d.fulfillment === "DELIVERED") && !editing && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-bone/60 px-4 py-3 text-[13px]">
            <div>
              <div className="text-ink-soft">{courierName}</div>
              <div className="font-mono text-[15px] tracking-wide text-ink select-all">{d.trackingNumber}</div>
            </div>
            <button type="button" onClick={() => setEditing(true)} className="text-[12px] text-ink-soft link-underline hover:text-ink">
              Ubah resi
            </button>
          </div>
        )}

        {d.fulfillment === "UNFULFILLED" && (
          <form action={action}>
            <input type="hidden" name="to" value="PACKED" />
            <Primary icon={Package}>Tandai sudah dikemas</Primary>
          </form>
        )}

        {(d.fulfillment === "UNFULFILLED" || d.fulfillment === "PACKED" || editing) && (
          <ShipForm
            action={action}
            courier={d.courier}
            resi={d.trackingNumber}
            label={editing ? "Simpan resi" : "Kirim pesanan"}
            to={editing ? d.fulfillment : "SHIPPED"}
            quiet={d.fulfillment === "UNFULFILLED"}
            onCancel={editing ? () => setEditing(false) : undefined}
          />
        )}

        {d.fulfillment === "SHIPPED" && !editing && (
          <form action={action}>
            <input type="hidden" name="to" value="DELIVERED" />
            <Primary icon={Home}>{d.cod ? "Sudah sampai, COD dibayar" : "Tandai sudah sampai"}</Primary>
          </form>
        )}

        {d.wa && d.trackingNumber && (d.fulfillment === "SHIPPED" || d.fulfillment === "DELIVERED") && !editing && (
          <a
            href={`https://wa.me/${d.wa}?text=${encodeURIComponent(waText)}`}
            target="_blank"
            rel="noreferrer noopener"
            className="flex h-10 items-center justify-center gap-2 rounded-full border border-line text-[13px] text-ink transition-colors hover:border-ink/40"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Kirim resi ke pembeli
          </a>
        )}

        <div className="flex min-h-5 flex-wrap items-center justify-between gap-3">
          <span aria-live="polite" className={cn("text-[12px]", state?.ok ? "text-ink-soft" : "text-brand")}>
            {state?.message}
          </span>
          {level > 0 && !editing && <Undo action={action} to={STEPS[level - 1]} />}
        </div>
      </div>
    </section>
  );
}

function ShipForm({
  action,
  courier,
  resi,
  label,
  to,
  quiet,
  onCancel,
}: {
  action: (f: FormData) => void;
  courier: string | null;
  resi: string | null;
  label: string;
  to: Fulfillment;
  quiet?: boolean;
  onCancel?: () => void;
}) {
  return (
    <form action={action} className={cn("space-y-3", quiet && "border-t border-dashed border-line pt-4")}>
      <input type="hidden" name="to" value={to} />
      {quiet && <p className="text-[12px] text-ink-soft">Atau langsung isi resi kalau paket sudah diserahkan ke kurir.</p>}
      <label className="block">
        <span className="mb-1.5 block text-[11px] uppercase tracking-[0.18em] text-ink-soft font-medium">Kurir</span>
        <select
          name="courier"
          required
          defaultValue={courier ?? ""}
          className="h-10 w-full rounded-lg border border-line bg-paper px-3 text-[13px] outline-none focus:border-brand"
        >
          <option value="" disabled>
            Pilih kurir
          </option>
          {Object.entries(COURIERS).map(([k, c]) => (
            <option key={k} value={k}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-[11px] uppercase tracking-[0.18em] text-ink-soft font-medium">Nomor resi</span>
        <input
          name="resi"
          required
          defaultValue={resi ?? ""}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Contoh JP1234567890"
          className="h-10 w-full rounded-lg border border-line bg-paper px-3 font-mono text-[13px] uppercase tracking-wide outline-none placeholder:normal-case placeholder:font-sans focus:border-brand"
        />
      </label>
      <div className="flex items-center gap-3">
        <Primary icon={Truck} outline={quiet}>
          {label}
        </Primary>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-[12px] text-ink-soft link-underline hover:text-ink">
            Batal
          </button>
        )}
      </div>
    </form>
  );
}

function Primary({ icon: Icon, outline, children }: { icon: LucideIcon; outline?: boolean; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "flex h-10 w-full items-center justify-center gap-2 rounded-full px-5 text-[13px] transition-colors disabled:opacity-60",
        outline ? "border border-line text-ink hover:border-ink/40" : "bg-brand text-paper hover:bg-brand-ink",
      )}
    >
      <Icon className="h-4 w-4" aria-hidden />
      {pending ? "Menyimpan…" : children}
    </button>
  );
}

const UNDO_LABEL: Record<Fulfillment, string> = {
  UNFULFILLED: "Kembalikan ke belum dikemas",
  PACKED: "Kembalikan ke dikemas",
  SHIPPED: "Kembalikan ke dikirim",
  DELIVERED: "",
};

function Undo({ action, to }: { action: (f: FormData) => void; to: { key: Fulfillment } }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(`${UNDO_LABEL[to.key]}? Pembeli akan melihat status ini.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="to" value={to.key} />
      <button type="submit" className="text-[12px] text-ink-soft link-underline hover:text-ink">
        {UNDO_LABEL[to.key]}
      </button>
    </form>
  );
}
