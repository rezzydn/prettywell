import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";

/** Stores are edited with the rest of the /stores page content. */
export default async function AdminStoresPage() {
  await requireAdmin();
  redirect("/admin/pages/stores");
}
