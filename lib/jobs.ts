import { cache } from "react";
import type { Job } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { JobListItem } from "@/components/careers/careers-view";
import type { JobDetail } from "@/components/careers/job-view";

/** Open jobs for /careers; [] if the table isn't there yet, so the page still renders. */
export async function listOpenJobs(): Promise<JobListItem[]> {
  try {
    const jobs = await prisma.job.findMany({ where: { isOpen: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
    return jobs.map((j) => ({
      slug: j.slug,
      title: j.titleId,
      department: j.department,
      location: j.location,
      type: j.type,
      summary: j.summaryId,
    }));
  } catch (err) {
    console.error("[careers] list failed", err);
    return [];
  }
}

export const getOpenJob = cache(async (slug: string): Promise<Job | null> => {
  try {
    return await prisma.job.findFirst({ where: { slug, isOpen: true } });
  } catch (err) {
    console.error("[careers] job load failed", err);
    return null;
  }
});

export const toJobDetail = (j: Job): JobDetail => ({
  id: j.id,
  title: j.titleId,
  department: j.department,
  location: j.location,
  type: j.type,
  summary: j.summaryId,
  description: j.descriptionId,
});
