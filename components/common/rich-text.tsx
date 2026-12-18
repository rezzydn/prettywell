import type { RtBlock, RtInline } from "@/lib/rich-text";

/** Renders sanitized rich-text blocks (lib/rich-text) as plain React elements. */
export function RichText({ blocks }: { blocks: RtBlock[] }) {
  return (
    <div className="max-w-[65ch] space-y-5 leading-relaxed text-ink-muted">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return (
              <h2 key={i} className="pt-6 font-display text-3xl tracking-tight text-ink first:pt-0">
                <Inlines c={b.c} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="pt-4 font-display text-2xl tracking-tight text-ink first:pt-0">
                <Inlines c={b.c} />
              </h3>
            );
          case "ul":
            return (
              <ul key={i} className="space-y-2">
                {b.items.map((it, n) => (
                  <li key={n} className="flex gap-3 text-ink">
                    <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
                    <span>
                      <Inlines c={it} />
                    </span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="space-y-2">
                {b.items.map((it, n) => (
                  <li key={n} className="flex gap-3 text-ink">
                    <span className="w-5 shrink-0 font-display text-brand tabular-nums">{n + 1}.</span>
                    <span>
                      <Inlines c={it} />
                    </span>
                  </li>
                ))}
              </ol>
            );
          default:
            return (
              <p key={i}>
                <Inlines c={b.c} />
              </p>
            );
        }
      })}
    </div>
  );
}

function Inlines({ c }: { c: RtInline[] }) {
  return (
    <>
      {c.map((n, i) => {
        let el: React.ReactNode = n.t;
        if (n.i) el = <em>{el}</em>;
        if (n.b) el = <strong className="font-semibold text-ink">{el}</strong>;
        if (n.href) {
          const external = !n.href.startsWith("/");
          el = (
            <a
              href={n.href}
              className="text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand"
              {...(external ? { target: "_blank", rel: "noreferrer noopener nofollow" } : {})}
            >
              {el}
            </a>
          );
        }
        return <span key={i}>{el}</span>;
      })}
    </>
  );
}
