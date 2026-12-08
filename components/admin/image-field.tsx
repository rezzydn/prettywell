"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw } from "lucide-react";
import { uploadAdminImage } from "@/app/(admin)/admin/upload-actions";
import type { ImageFolder } from "@/lib/admin-images";
import { cn } from "@/lib/utils";

/**
 * One image: shows the current picture, uploads a replacement to the assets bucket and
 * reports the new key. Pair it with a hidden input (or state) that holds the key.
 */
export function ImageField({
  folder,
  url,
  onChange,
  aspect = "aspect-[4/3]",
  contain = false,
  label = "Gambar",
}: {
  folder: ImageFolder;
  url: string | null;
  onChange: (key: string, url: string) => void;
  aspect?: string;
  contain?: boolean;
  label?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    const fd = new FormData();
    fd.append("folder", folder);
    fd.append("file", file);
    try {
      const res = await uploadAdminImage(fd);
      if (res.ok) onChange(res.key, res.url);
      else setError(res.message);
    } catch {
      setError("Upload gagal (maks. 5 MB).");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <div className={cn("relative overflow-hidden bg-bone", aspect)}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className={cn("h-full w-full", contain ? "object-contain p-4" : "object-cover")} />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-ink-soft">Belum ada gambar</div>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-paper/70">
            <Loader2 className="h-5 w-5 animate-spin text-ink" />
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={busy}
        className="mt-2 inline-flex h-11 items-center gap-2 border border-line px-4 text-sm text-ink transition-colors hover:bg-bone disabled:opacity-60"
      >
        {url ? <RefreshCw className="h-3.5 w-3.5" /> : <ImagePlus className="h-3.5 w-3.5" />}
        {busy ? "Mengunggah…" : url ? `Ganti ${label.toLowerCase()}` : `Unggah ${label.toLowerCase()}`}
      </button>
      <span className="ml-3 text-[12px] text-ink-soft">JPG, PNG, WebP, AVIF · maks. 5 MB</span>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => upload(e.target.files?.[0])}
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-brand">
          {error}
        </p>
      )}
    </div>
  );
}
