import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { getPrivateFile } from "@/lib/storage";
import { jobSlug } from "@/lib/careers";

export const dynamic = "force-dynamic";

/**
 * Streams an applicant's uploaded CV from the private bucket, for admins only.
 * Shown inline (for the preview); ?download=1 saves it instead.
 */
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    await assertAdmin();
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }

  const app = await prisma.jobApplication.findUnique({ where: { id: params.id }, select: { cvKey: true, name: true } });
  if (!app?.cvKey) return new Response("Not found", { status: 404 });
  const file = await getPrivateFile(app.cvKey);
  if (!file) return new Response("Not found", { status: 404 });

  const download = new URL(req.url).searchParams.has("download");
  const filename = `CV-${jobSlug(app.name)}.pdf`;
  return new Response(file.body, {
    headers: {
      "Content-Type": "application/pdf",
      ...(file.length ? { "Content-Length": String(file.length) } : {}),
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      // The PDF may only be framed by the studio itself.
      "Content-Security-Policy": "frame-ancestors 'self'",
    },
  });
}
