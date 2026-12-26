import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/page-header";
import { JobEditor } from "@/components/admin/job-editor";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit lowongan" };

export default async function EditJobPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const j = await prisma.job.findUnique({ where: { id: params.id } });
  if (!j) notFound();
  return (
    <div className="max-w-[1100px] mx-auto">
      <Link href="/admin/careers" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-ink-soft hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Semua lowongan
      </Link>
      <AdminPageHeader eyebrow="Studio · Karier" title={j.titleId} />
      <JobEditor
        initial={{
          id: j.id, slug: j.slug, titleId: j.titleId, department: j.department, location: j.location,
          type: j.type, summaryId: j.summaryId, descriptionId: j.descriptionId,
          isOpen: j.isOpen, sortOrder: j.sortOrder,
        }}
      />
    </div>
  );
}
