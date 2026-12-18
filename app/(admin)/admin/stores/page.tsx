import { redirect } from "next/navigation";

/** Stores are edited with the rest of the /stores page content. */
export default function AdminStoresPage() {
  redirect("/admin/pages/stores");
}
