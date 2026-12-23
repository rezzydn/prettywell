import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";

/** Fraunces (the site's display face) as WOFF/TTF; the image renderer can't read WOFF2. Null = default font. */
async function loadFraunces(): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch("https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@144,500&display=swap", {
      // An old user agent makes Google Fonts answer with WOFF instead of WOFF2.
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534.30 (KHTML, like Gecko) Safari/534.30" },
      signal: AbortSignal.timeout(4000),
    }).then((r) => r.text());
    // Google splits the font by script; the Latin block covers Indonesian and English.
    const latin = css.slice(css.lastIndexOf("/* latin */"));
    const url = latin.match(/src: url\((https:[^)]+)\) format\('(?:woff|truetype|opentype)'\)/)?.[1];
    if (!url) return null;
    return await fetch(url, { signal: AbortSignal.timeout(4000) }).then((r) => (r.ok ? r.arrayBuffer() : null));
  } catch {
    return null;
  }
}

/** The picture link previews use (WhatsApp, Instagram, Facebook, X) when a page has none of its own. */
export async function GET() {
  const [fraunces, logo] = await Promise.all([loadFraunces(), readFile(join(process.cwd(), "public/images/logo/pwlogo-white.png"))
    .then((b) => `data:image/png;base64,${b.toString("base64")}`)
    .catch(() => null)]);
  // Satori breaks on fontFamily: undefined, so the key is only set when the font loaded.
  const display = fraunces ? { fontFamily: "Fraunces" } : {};

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#75183f", color: "#fdf5ef", padding: "72px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          {logo ? <img src={logo} width={145} height={120} /> : <div style={{ fontSize: 44, fontWeight: 700 }}>Prettywell</div>}
          <div style={{ fontSize: 24, letterSpacing: 6, textTransform: "uppercase", opacity: 0.75 }}>Skincare lokal Indonesia</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, lineHeight: 1.02, ...display, letterSpacing: -2 }}>Formula jujur,</div>
          <div style={{ fontSize: 92, lineHeight: 1.02, ...display, letterSpacing: -2, color: "#faeaec", opacity: 0.85 }}>hasil yang berani.</div>
          <div style={{ marginTop: 28, fontSize: 30, opacity: 0.8 }}>Harga resmi, langsung dari brand · prettywell.shop</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: fraunces ? [{ name: "Fraunces", data: fraunces, weight: 500, style: "normal" }] : undefined,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" },
    },
  );
}
