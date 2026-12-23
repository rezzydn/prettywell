import { CareersView } from "@/components/careers/careers-view";
import { getPageContent } from "@/lib/site-content";
import { listOpenJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Karier",
  description: "Lowongan kerja di Prettywell. Lihat posisi yang sedang dibuka dan kirim lamaranmu.",
};

export default async function CareersPage() {
  const [content, jobs] = await Promise.all([getPageContent("careers"), listOpenJobs()]);
  return <CareersView content={content} jobs={jobs} />;
}
