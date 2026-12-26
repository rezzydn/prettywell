import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { JobEditor } from "@/components/admin/job-editor";
import { requireAdmin } from "@/lib/admin-guard";

export const metadata = { title: "Lowongan baru" };

export default async function NewJobPage() {
  await requireAdmin();
  return (
    <div className="max-w-[1100px] mx-auto">
      <Link href="/admin/careers" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-ink-soft hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Semua lowongan
      </Link>
      <AdminPageHeader eyebrow="Studio · Karier" title="Lowongan baru" />
      <JobEditor
        initial={{
          id: null, slug: "", titleId: "", department: "", location: "Kediri", type: "FULL_TIME",
          summaryId: "", descriptionId: "", isOpen: true, sortOrder: 0,
        }}
      />
    </div>
  );
}
