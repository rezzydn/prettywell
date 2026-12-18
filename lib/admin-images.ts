import { randomUUID } from "node:crypto";
import { assetUrl } from "@/lib/assets";
import { putAsset } from "@/lib/storage";

export const IMAGE_FOLDERS = ["products", "banners", "home", "pages"] as const;
export type ImageFolder = (typeof IMAGE_FOLDERS)[number];
export type UploadResult = { ok: true; key: string; url: string } | { ok: false; message: string };

const MAX_BYTES = 5 * 1024 * 1024;

/** Identify by magic bytes, not by the browser-supplied type or file name. */
function sniffImage(b: Uint8Array): { ext: string; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", type: "image/png" };
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", type: "image/webp" };
  if (ascii(4, 8) === "ftyp" && /^avi[fs]$/.test(ascii(8, 12))) return { ext: "avif", type: "image/avif" };
  return null;
}

/** Validates an uploaded image and writes it to the public assets bucket under a fresh key. */
export async function storeImage(file: FormDataEntryValue | null, folder: ImageFolder): Promise<UploadResult> {
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Pilih file gambar." };
  if (file.size > MAX_BYTES) return { ok: false, message: "Maksimal 5 MB per foto." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniffImage(bytes);
  if (!kind) return { ok: false, message: "Format harus JPG, PNG, WebP, atau AVIF." };

  const key = `${folder}/${randomUUID()}.${kind.ext}`;
  try {
    await putAsset(key, bytes, kind.type);
  } catch (err) {
    console.error("[admin] image upload failed", err);
    return { ok: false, message: "Upload gagal. Coba lagi." };
  }
  return { ok: true, key, url: assetUrl(key) };
}
