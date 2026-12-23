import { JobView } from "@/components/careers/job-view";

export const metadata = { title: "Lamaran umum · Karier", robots: { index: false, follow: false } };

export default function OpenApplicationPage() {
  return <JobView job={null} />;
}
