"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { formatRupiahShort } from "@/lib/admin-data";
import type { DayPoint } from "@/lib/admin-dashboard";

const RANGES = [7, 14, 30] as const;

/** Daily revenue of real sales (paid + COD), Jakarta days. The range lives in the URL (?range=). */
export function RevenueChart({ data, range }: { data: DayPoint[]; range: number }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const W = 760;
  const H = 220;
  const padX = 24;
  const padY = 24;
  const gradId = useId();

  // Baseline at zero so a quiet day reads as zero, not as the bottom of a zoomed-in scale.
  const min = 0;
  const span = Math.max(1, ...data.map((d) => d.revenue));

  const points = useMemo(
    () =>
      data.map((d, i) => {
        const x = padX + (i / (data.length - 1)) * (W - padX * 2);
        const y = padY + (1 - (d.revenue - min) / span) * (H - padY * 2);
        return { x, y, ...d };
      }),
    [data, span],
  );

  const linePath = points.reduce(
    (acc, p, i) => acc + (i === 0 ? `M ${p.x} ${p.y}` : ` L ${p.x} ${p.y}`),
    "",
  );
  const areaPath =
    linePath + ` L ${points[points.length - 1].x} ${H - padY} L ${points[0].x} ${H - padY} Z`;

  const total = data.reduce((s, d) => s + d.revenue, 0);
  const orderCount = data.reduce((s, d) => s + d.orders, 0);
  const avgOrders = orderCount / data.length;
  const hover = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="bg-paper border border-line">
      <div className="flex items-start justify-between gap-4 p-5 lg:p-6 border-b border-line">
        <div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">
            Pendapatan · {range} hari terakhir
          </div>
          <div className="mt-2 font-display text-[28px] tracking-tight leading-none tabular-nums">
            {formatRupiahShort(total)}
          </div>
          <div className="mt-2 text-[12px] text-ink-soft">
            {orderCount ? (
              <>
                <span className="tabular-nums text-ink">{orderCount.toLocaleString("id-ID")}</span> pesanan · rata-rata{" "}
                <span className="tabular-nums text-ink">{avgOrders.toLocaleString("id-ID", { maximumFractionDigits: 1 })}</span>/hari
              </>
            ) : (
              "Belum ada penjualan di periode ini."
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 text-[12px] text-ink-soft">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`/admin?range=${r}`}
              scroll={false}
              aria-current={r === range ? "true" : undefined}
              className={
                "inline-flex h-9 min-w-11 items-center justify-center px-2.5 transition-colors " +
                (r === range ? "bg-ink text-paper" : "text-ink-soft hover:text-ink hover:bg-bone")
              }
            >
              {r}H
            </Link>
          ))}
        </div>
      </div>

      <div className="relative px-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-[220px]"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Y grid */}
          {[0.25, 0.5, 0.75].map((p) => (
            <line
              key={p}
              x1={padX}
              x2={W - padX}
              y1={padY + p * (H - padY * 2)}
              y2={padY + p * (H - padY * 2)}
              stroke="var(--line)"
              strokeDasharray="2 4"
            />
          ))}

          <path d={areaPath} fill={`url(#${gradId})`} />
          <path
            d={linePath}
            fill="none"
            stroke="var(--brand)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Hover hit areas */}
          {points.map((p, i) => {
            const w = (W - padX * 2) / (points.length - 1);
            return (
              <g key={p.date}>
                <rect
                  x={p.x - w / 2}
                  y={0}
                  width={w}
                  height={H}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={hoverIdx === i ? 4 : 0}
                  fill="var(--brand)"
                  stroke="var(--paper)"
                  strokeWidth="2"
                  className="transition-all"
                />
              </g>
            );
          })}

          {/* Hover guide line */}
          {hover && (
            <line
              x1={hover.x}
              x2={hover.x}
              y1={padY}
              y2={H - padY}
              stroke="var(--ink)"
              strokeOpacity="0.2"
              strokeDasharray="2 3"
            />
          )}
        </svg>

        {/* Tooltip */}
        {hover && (
          <div
            className="pointer-events-none absolute -top-2 -translate-y-full bg-ink text-paper text-[11px] px-2.5 py-1.5 whitespace-nowrap"
            style={{
              left: `${(hover.x / W) * 100}%`,
              transform: "translateX(-50%) translateY(-110%)",
            }}
          >
            <div className="text-paper/80 tracking-wide uppercase text-[10px]">
              {formatDate(hover.date)}
            </div>
            <div className="tabular-nums">{formatRupiahShort(hover.revenue)}</div>
            <div className="text-paper/85 text-[11px] tabular-nums">
              {hover.orders} pesanan
            </div>
          </div>
        )}
      </div>

      {/* X axis labels */}
      <div className="px-6 pb-4 pt-1 flex items-center justify-between text-[10px] tracking-wide text-ink-soft tabular-nums">
        {[points[0], points[Math.floor(points.length / 2)], points[points.length - 1]].map(
          (p) => (
            <span key={p.date}>{formatDate(p.date)}</span>
          ),
        )}
      </div>
    </div>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
}
