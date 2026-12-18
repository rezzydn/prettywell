"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Check, Loader2, Save } from "lucide-react";
import { saveAdminProfile, type ProfileSaveState } from "@/app/(admin)/admin/settings/actions";
import { PROFILE_LIMITS, type AdminProfile } from "@/lib/admin-profile";
import { formatPhone } from "@/lib/seller-applications";
import { cn } from "@/lib/utils";

const input =
  "w-full h-10 px-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors disabled:bg-bone/60 disabled:text-ink-soft";

/** Name, email and phone shown in the studio. The login itself stays in the environment. */
export function AdminProfileForm({ initial, username }: { initial: AdminProfile; username: string }) {
  const [state, action] = useFormState<ProfileSaveState, FormData>(saveAdminProfile, null);
  const bad = (f: "name" | "email" | "phone") => state?.ok === false && state.field === f;

  return (
    <form action={action} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Nama lengkap" hint="Tampil di pojok kiri bawah studio.">
          <input
            name="name"
            required
            maxLength={PROFILE_LIMITS.name}
            defaultValue={initial.name}
            placeholder="Contoh: Intan Kurnia"
            autoComplete="name"
            aria-invalid={bad("name") || undefined}
            className={cn(input, bad("name") && "border-brand")}
          />
        </Field>
        <Field label="Email">
          <input
            name="email"
            type="email"
            required
            maxLength={PROFILE_LIMITS.email}
            defaultValue={initial.email}
            autoComplete="email"
            aria-invalid={bad("email") || undefined}
            className={cn(input, bad("email") && "border-brand")}
          />
        </Field>
        <Field label="Telepon / WhatsApp" hint="Opsional.">
          <input
            name="phone"
            type="tel"
            inputMode="tel"
            defaultValue={initial.phone ? formatPhone(initial.phone) : ""}
            placeholder="0811 354 488"
            autoComplete="tel"
            aria-invalid={bad("phone") || undefined}
            className={cn(input, bad("phone") && "border-brand")}
          />
        </Field>
        <Field label="Login" hint="Nama login dan kata sandi diatur di server (ADMIN_USER, ADMIN_PASSWORD).">
          <input value={`${username} · Owner`} disabled readOnly className={input} />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
        <SaveButton />
        {state && (
          <span
            role={state.ok ? "status" : "alert"}
            className={cn("inline-flex items-center gap-1.5 text-[13px]", state.ok ? "text-ink-muted" : "text-brand")}
          >
            {state.ok && <Check className="h-3.5 w-3.5 text-brand" aria-hidden />}
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-9 items-center gap-1.5 bg-brand px-4 text-[13px] text-paper transition-colors hover:bg-brand-ink disabled:opacity-60"
    >
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="h-3.5 w-3.5" aria-hidden />}
      {pending ? "Menyimpan…" : "Simpan profil"}
    </button>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[11px] text-ink-soft">{hint}</span>}
    </label>
  );
}
