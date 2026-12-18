import { notFound } from "next/navigation";
import { JobView } from "@/components/careers/job-view";
import { getOpenJob, toJobDetail } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const job = await getOpenJob(params.slug);
  return job ? { title: `${job.titleId} · Karier`, description: job.summaryId } : { title: "Karier" };
}

/** Closed or unknown jobs 404; their applications stay in admin. */
export default async function JobPage({ params }: { params: { slug: string } }) {
  const job = await getOpenJob(params.slug);
  if (!job) notFound();
  return <JobView job={toJobDetail(job)} />;
}
