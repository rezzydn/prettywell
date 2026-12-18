"use client";

import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { saveSocialLinks, type SocialSaveState } from "@/app/(admin)/admin/settings/actions";
import { SOCIALS, type SocialKey, type SocialLinks } from "@/lib/site-chrome";
import { FacebookIcon, InstagramIcon, TikTokIcon, XIcon, YouTubeIcon } from "@/components/common/social-icons";
import { SaveButton, Status } from "@/components/admin/promo-bar-form";
import { cn } from "@/lib/utils";

const input =
  "w-full h-10 pl-10 pr-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors";

const ICONS: Record<SocialKey, (p: { className?: string }) => JSX.Element> = {
  instagram: InstagramIcon,
  tiktok: TikTokIcon,
  facebook: FacebookIcon,
  x: XIcon,
  youtube: YouTubeIcon,
};

/** Icons in the footer's bottom row. A blank field hides that icon. */
export function SocialLinksForm({ initial }: { initial: SocialLinks }) {
  const [state, action] = useFormState<SocialSaveState, FormData>(saveSocialLinks, null);
  const [values, setValues] = useState<SocialLinks>(initial);
  // After a save, show the links as stored (https:// added where it was left off).
  useEffect(() => {
    if (state?.ok && state.links) setValues(state.links);
  }, [state]);

  return (
    <form action={action} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SOCIALS.map((s) => {
          const Icon = ICONS[s.key];
          const bad = state?.ok === false && state.field === s.key;
          return (
            <label key={s.key} className="block">
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">{s.label}</span>
              <span className="relative block">
                <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  name={s.key}
                  type="text"
                  inputMode="url"
                  value={values[s.key]}
                  onChange={(e) => setValues((v) => ({ ...v, [s.key]: e.target.value }))}
                  placeholder={s.example}
                  aria-invalid={bad || undefined}
                  className={cn(input, bad && "border-brand")}
                />
              </span>
            </label>
          );
        })}
      </div>
      <p className="text-[11px] text-ink-soft">Kosongkan kolom untuk menyembunyikan ikonnya di footer.</p>

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
        <SaveButton label="Simpan link" />
        <Status state={state} />
      </div>
    </form>
  );
}
