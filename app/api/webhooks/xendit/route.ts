import { NextResponse } from "next/server";
import { applyInvoice } from "@/lib/orders";
import { getInvoice, verifyCallbackToken, XenditError } from "@/lib/xendit";

export const dynamic = "force-dynamic";

/**
 * Xendit Invoice callback (Dashboard → Settings → Webhooks → "Invoices paid").
 * The body is only trusted for the invoice id: after checking the callback token we
 * re-read the invoice from Xendit's API and apply that.
 */
export async function POST(req: Request) {
  if (!verifyCallbackToken(req.headers.get("x-callback-token"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const payload = (await req.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof payload?.id === "string" ? payload.id : null;
  if (!id) return NextResponse.json({ error: "missing invoice id" }, { status: 400 });

  try {
    const invoice = await getInvoice(id);
    const updated = await applyInvoice(invoice);
    return NextResponse.json({ ok: true, status: invoice.status, updated: updated ?? 0 });
  } catch (err) {
    // Unknown invoice (e.g. the dashboard's sample "Test" callback): acknowledge, nothing to do.
    if (err instanceof XenditError && err.status === 404) {
      return NextResponse.json({ ok: true, ignored: "unknown invoice" });
    }
    console.error("[xendit webhook]", id, err);
    // Non-2xx makes Xendit retry later.
    return NextResponse.json({ error: "processing failed" }, { status: 500 });
  }
}
