import { assertAdmin } from "@/lib/admin-guard";
import { filterCustomers, isCustomerSort, isCustomerTab, listCustomers } from "@/lib/admin-customers";
import { TIER_LABEL } from "@/lib/membership";

export const dynamic = "force-dynamic";

/** Quote a CSV cell; leading = + - @ are prefixed so spreadsheets don't run them as formulas. */
function cell(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const wibStamp = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta", dateStyle: "short", timeStyle: "short" }).format(d) : "";

/** Same filters as /admin/customers (tab, q, sort), one row per customer. */
export async function GET(req: Request) {
  try {
    await assertAdmin();
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }

  const sp = new URL(req.url).searchParams;
  const tab = isCustomerTab(sp.get("tab")) ? (sp.get("tab") as Parameters<typeof filterCustomers>[1]) : "buyers";
  const sort = isCustomerSort(sp.get("sort")) ? (sp.get("sort") as Parameters<typeof filterCustomers>[3]) : "recent";
  const q = (sp.get("q") ?? "").trim().slice(0, 60);
  const rows = filterCustomers(await listCustomers(), tab, q, sort);

  const header = ["nama", "email", "telepon", "kota", "pembelian", "total_belanja", "pesanan_belum_bayar_atau_batal", "pembelian_pertama_wib", "order_terakhir", "order_terakhir_wib", "member", "email_terkonfirmasi"];
  const lines = rows.map((c) =>
    [c.name, c.email, c.phone, c.city, c.purchases, c.spend, c.otherOrders, wibStamp(c.firstPurchaseAt), c.lastOrderNumber, wibStamp(c.lastOrderAt), c.account ? TIER_LABEL[c.account.tier] : "", c.account ? (c.account.verified ? "ya" : "belum") : ""]
      .map(cell)
      .join(","),
  );

  const date = new Date().toISOString().slice(0, 10);
  // BOM so Excel opens UTF-8 correctly.
  return new Response("\uFEFF" + [header.join(","), ...lines].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="prettywell-pelanggan-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
