import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { assetUrl } from "@/lib/assets";

export const dynamic = "force-dynamic";

/** Quote a CSV cell; leading = + - @ are prefixed so spreadsheets don't run them as formulas. */
function cell(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET() {
  try {
    await assertAdmin();
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }

  const rows = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { concerns: { select: { concernSlug: true } } },
  });

  const header = [
    "id", "slug", "name", "category", "price", "compare_price", "size", "stock",
    "published", "badge", "bundle", "concerns", "sort_order", "image_1", "updated_at",
  ];
  const lines = rows.map((p) =>
    [
      p.id, p.slug, p.name, p.categorySlug, p.price, p.comparePrice, p.size, p.stock ?? "",
      p.isPublished ? "yes" : "no", p.badge ?? "", p.bundle ? "yes" : "no",
      p.concerns.map((c) => c.concernSlug).join("|"), p.sortOrder,
      p.images[0] ? assetUrl(p.images[0]) : "", p.updatedAt.toISOString(),
    ]
      .map(cell)
      .join(","),
  );

  const date = new Date().toISOString().slice(0, 10);
  // BOM so Excel opens UTF-8 correctly.
  return new Response("﻿" + [header.join(","), ...lines].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="prettywell-produk-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
