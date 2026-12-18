import { assertAdmin } from "@/lib/admin-guard";
import { isNewsletterTab, listSubscribers, newsletterWhere, SOURCE_LABEL } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

/** Quote a CSV cell; leading = + - @ are prefixed so spreadsheets don't run them as formulas. */
function cell(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const wibStamp = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta", dateStyle: "short", timeStyle: "short" }).format(d) : "";

/** Same filters as /admin/newsletter (tab, q). Default: only people still subscribed. */
export async function GET(req: Request) {
  try {
    await assertAdmin();
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }
  const sp = new URL(req.url).searchParams;
  const tab = isNewsletterTab(sp.get("tab")) ? (sp.get("tab") as Parameters<typeof newsletterWhere>[0]) : "active";
  const q = (sp.get("q") ?? "").trim().slice(0, 60);
  let rows: Awaited<ReturnType<typeof listSubscribers>>;
  try {
    rows = await listSubscribers(newsletterWhere(tab, q));
  } catch (err) {
    console.error("[newsletter] export failed", err);
    return new Response("Daftar newsletter tidak bisa dimuat sekarang. Coba lagi sebentar lagi.", { status: 503 });
  }

  const header = ["email", "status", "bahasa", "sumber", "daftar_wib", "berhenti_wib", "member"];
  const lines = rows.map((r) =>
    [r.email, r.status === "SUBSCRIBED" ? "berlangganan" : "berhenti", r.locale, SOURCE_LABEL[r.source] ?? r.source, wibStamp(r.subscribedAt), wibStamp(r.unsubscribedAt), r.member ? "ya" : ""]
      .map(cell)
      .join(","),
  );
  const date = new Date().toISOString().slice(0, 10);
  return new Response("\uFEFF" + [header.join(","), ...lines].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="prettywell-newsletter-${tab}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
