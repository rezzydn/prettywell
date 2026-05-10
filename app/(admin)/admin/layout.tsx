import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminTopbar } from "@/components/admin/topbar";

export const metadata: Metadata = {
  title: {
    default: "Studio · Prettywell",
    template: "%s · Studio Prettywell",
  },
  description: "Panel administrasi Prettywell.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex bg-bone/40">
      <AdminSidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopbar />
        <main className="flex-1 px-6 lg:px-8 py-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
