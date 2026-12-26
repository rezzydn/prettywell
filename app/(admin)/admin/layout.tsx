import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminTopbar } from "@/components/admin/topbar";
import { getNavCounts } from "@/lib/admin-counts";
import { getAdminProfile } from "@/lib/site-content";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Studio · Prettywell",
    template: "%s · Studio Prettywell",
  },
  description: "Panel administrasi Prettywell.",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Never trust middleware alone: no session, no studio (see lib/admin-guard).
  await requireAdmin();
  const [counts, profile] = await Promise.all([getNavCounts(), getAdminProfile()]);
  // The saved profile name (Pengaturan), else the login name.
  const username = profile.name || process.env.ADMIN_USER || "admin";

  return (
    <div className="min-h-dvh flex bg-bone/40">
      <AdminSidebar counts={counts} username={username} />
      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopbar counts={counts} username={username} />
        <main className="flex-1 px-5 sm:px-6 lg:px-8 py-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
