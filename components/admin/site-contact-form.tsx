"use client";

import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { Mail } from "lucide-react";
import { saveSiteContact, type ContactSaveState } from "@/app/(admin)/admin/settings/actions";
import { localWhatsApp, type SiteContact } from "@/lib/site-chrome";
import { WhatsAppIcon } from "@/components/common/social-icons";
import { SaveButton, Status } from "@/components/admin/promo-bar-form";
import { cn } from "@/lib/utils";

const input =
  "w-full h-10 pl-10 pr-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors";

/** One WhatsApp and one email for the whole shop. */
export function SiteContactForm({ initial }: { initial: SiteContact }) {
  const [state, action] = useFormState<ContactSaveState, FormData>(saveSiteContact, null);
  const [wa, setWa] = useState(localWhatsApp(initial.whatsapp));
  const [email, setEmail] = useState(initial.email);
  useEffect(() => {
    if (state?.ok && state.contact) {
      setWa(localWhatsApp(state.contact.whatsapp));
      setEmail(state.contact.email);
    }
  }, [state]);
  const bad = (f: "whatsapp" | "email") => state?.ok === false && state.field === f;

  return (
    <form action={action} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">WhatsApp</span>
          <span className="relative block">
            <WhatsAppIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              name="whatsapp"
              type="tel"
              inputMode="tel"
              value={wa}
              onChange={(e) => setWa(e.target.value)}
              placeholder="0811 354 488"
              aria-invalid={bad("whatsapp") || undefined}
              className={cn(input, bad("whatsapp") && "border-brand")}
            />
          </span>
          <span className="mt-1.5 block text-[11px] text-ink-soft">Tombol chat di footer, Kontak, Temukan Kami, produk, pesanan, dan lacak pesanan.</span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">Email</span>
          <span className="relative block">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input
              name="email"
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="halo@prettywell.shop"
              aria-invalid={bad("email") || undefined}
              className={cn(input, bad("email") && "border-brand")}
            />
          </span>
          <span className="mt-1.5 block text-[11px] text-ink-soft">Di footer dan sebagai email umum di halaman Kontak.</span>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
        <SaveButton label="Simpan kontak" />
        <Status state={state} />
      </div>
    </form>
  );
}
