"use server";

import { assertAdmin } from "@/lib/admin-guard";
import { IMAGE_FOLDERS, storeImage, type ImageFolder, type UploadResult } from "@/lib/admin-images";

/** Image upload for admin editors. `folder` must be one of IMAGE_FOLDERS. */
export async function uploadAdminImage(form: FormData): Promise<UploadResult> {
  await assertAdmin();
  const folder = String(form.get("folder") ?? "");
  if (!IMAGE_FOLDERS.includes(folder as ImageFolder)) return { ok: false, message: "Folder tidak valid." };
  return storeImage(form.get("file"), folder as ImageFolder);
}
