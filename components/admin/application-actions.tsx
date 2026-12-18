"use client";

import { useEffect, useState, useTransition } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Trash2 } from "lucide-react";
import type { ApplicationStatus } from "@prisma/client";
import type { NoteState } from "@/app/(admin)/admin/sellers/actions";
import { APPLICATION_STATUSES, LIMITS, STATUS_LABEL } from "@/lib/seller-applications";
import { cn } from "@/lib/utils";

/** Server actions already bound to one application (seller or job). */
export type ApplicationActionSet = {
  setStatus: (status: string) => Promise<void>;
  saveNote: (prev: NoteState, form: FormData) => Promise<NoteState>;
  remove: () => Promise<void>;
};

/** Status picker, internal note and delete for one application. */
export function ApplicationActions({
  name,
  status,
  note,
  actions,
}: {
  name: string;
  status: ApplicationStatus;
  note: string;
  actions: ApplicationActionSet;
}) {
  const [pending, start] = useTransition();
  const [draft, setDraft] = useState(note);
  const [state, action] = useFormState<NoteState, FormData>(actions.saveNote, null);
  const [shown, setShown] = useState<NoteState>(null);

  // Show "Tersimpan" briefly after each save.
  useEffect(() => {
    if (!state) return;
    setShown(state);
    if (!state.ok) return;
    const t = setTimeout(() => setShown(null), 2500);
    return () => clearTimeout(t);
  }, [state]);

  const dirty = draft.trim() !== note.trim();

  return (
    <div className={cn("space-y-4 md:border-l md:border-line md:pl-8", pending && "opacity-60")}>
      <fieldset>
        <legend className="mb-2 text-[11px] uppercase tracking-[0.18em] text-ink-soft font-medium">Status</legend>
        <div className="grid grid-cols-2 gap-1.5">
          {APPLICATION_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              disabled={pending || s === status}
              aria-pressed={s === status}
              onClick={() => start(() => actions.setStatus(s))}
              className={cn(
                "h-9 rounded-full text-[13px] transition-colors",
                s === status
                  ? "bg-ink text-paper cursor-default"
                  : "border border-line text-ink-muted hover:border-ink/40 hover:text-ink",
              )}
            >
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </fieldset>

      <form action={action}>
        <label className="block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.18em] text-ink-soft font-medium">
            Catatan tim
          </span>
          <textarea
            name="note"
            rows={3}
            maxLength={LIMITS.note}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Hanya terlihat di Studio"
            className="w-full resize-y rounded-lg border border-line bg-paper px-3 py-2 text-[13px] leading-relaxed outline-none focus:border-brand"
          />
        </label>
        <div className="mt-2 flex items-center justify-between gap-3 min-h-8">
          <span aria-live="polite" className={cn("text-[12px]", shown?.ok ? "text-ink-soft" : "text-brand")}>
            {shown?.message}
          </span>
          {dirty && <SaveNote />}
        </div>
      </form>

      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (window.confirm(`Hapus aplikasi dari ${name}? Ini tidak bisa dibatalkan.`)) start(() => actions.remove());
        }}
        className="inline-flex items-center gap-1.5 text-[12px] text-ink-soft hover:text-brand transition-colors"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden />
        Hapus
      </button>
    </div>
  );
}

function SaveNote() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="h-8 rounded-full bg-brand px-4 text-[12px] text-paper transition-colors hover:bg-brand-ink disabled:opacity-60"
    >
      {pending ? "Menyimpan…" : "Simpan catatan"}
    </button>
  );
}
