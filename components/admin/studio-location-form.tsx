"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useState } from "react";
import { ExternalLink, Loader2, MapPin, Save } from "lucide-react";
import { saveStudioLocation, type StudioSaveState } from "@/app/(admin)/admin/settings/actions";
import { studioEmbedSrc, type StudioLocation } from "@/lib/studio-location";
import { cn } from "@/lib/utils";

const input =
  "w-full h-10 px-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors";

/** Studio name, address and Google Maps link shown on /contact. */
export function StudioLocationForm({ initial }: { initial: StudioLocation }) {
  const [state, action] = useFormState<StudioSaveState, FormData>(saveStudioLocation, null);
  const saved = state?.ok && state.location ? state.location : initial;
  const [mapsUrl, setMapsUrl] = useState(initial.mapsUrl);

  return (
    <form action={action} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
            Nama studio
          </span>
          <input name="name" required defaultValue={initial.name} className={input} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
            Link Google Maps
          </span>
          <input
            name="mapsUrl"
            type="url"
            required
            value={mapsUrl}
            onChange={(e) => setMapsUrl(e.target.value)}
            placeholder="https://maps.app.goo.gl/…"
            className={input}
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
          Alamat lengkap
        </span>
        <input name="address" required defaultValue={initial.address} className={input} />
      </label>
      <p className="text-[12px] text-ink-soft">
        Di Google Maps: buka lokasi studio, ketuk <strong className="font-medium text-ink">Bagikan</strong>, lalu{" "}
        <strong className="font-medium text-ink">Salin link</strong>. Titik peta dibaca otomatis dari link saat disimpan.
      </p>

      <div className="overflow-hidden border border-line">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-bone/40 px-3 py-2 text-[12px]">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-ink-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden />
            <span className="truncate">
              {saved.lat !== null && saved.lng !== null
                ? `Titik peta: ${saved.lat.toFixed(5)}, ${saved.lng.toFixed(5)}`
                : "Titik peta belum ada, peta mencari berdasarkan alamat"}
            </span>
          </span>
          <a
            href={saved.mapsUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex shrink-0 items-center gap-1 text-ink hover:text-brand"
          >
            Buka <ExternalLink className="h-3 w-3" aria-hidden />
          </a>
        </div>
        <iframe
          key={studioEmbedSrc(saved)}
          src={studioEmbedSrc(saved)}
          title="Pratinjau peta studio"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-56 w-full"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton />
        {state && (
          <p role="status" className={cn("text-[13px]", state.ok ? "text-ink-muted" : "text-brand")}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-9 items-center gap-1.5 bg-ink px-4 text-[13px] text-paper transition-colors hover:bg-brand disabled:opacity-60"
    >
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="h-3.5 w-3.5" aria-hidden />}
      Simpan lokasi
    </button>
  );
}
