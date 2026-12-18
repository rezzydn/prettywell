/**
 * Transactional email through Resend's HTTP API (no SDK). Optional: without RESEND_API_KEY
 * nothing is sent and callers fall back (e.g. a reset link made by admin, sent on WhatsApp).
 *
 * Env: RESEND_API_KEY, EMAIL_FROM (e.g. "Prettywell <info@prettywell.shop>", a domain verified in Resend).
 */
import { configuredOrigin } from "@/lib/site-url";

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A plain branded email with one button. Returns true when Resend accepted it. */
export async function sendActionEmail(opts: {
  to: string;
  subject: string;
  heading: string;
  body: string;
  button: string;
  url: string;
  footnote?: string;
}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const from = process.env.EMAIL_FROM || "Prettywell <info@prettywell.shop>";
  const html = `<!doctype html><html><body style="margin:0;background:#f7f1ee;font-family:Helvetica,Arial,sans-serif;color:#2a1720">
<div style="max-width:520px;margin:0 auto;padding:40px 24px">
<div style="font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#7a1f45">Prettywell</div>
<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:28px;margin:16px 0">${esc(opts.heading)}</h1>
<p style="font-size:15px;line-height:1.6;color:#5b4450">${esc(opts.body)}</p>
<p style="margin:28px 0"><a href="${esc(opts.url)}" style="background:#7a1f45;color:#fff;text-decoration:none;padding:14px 24px;border-radius:999px;font-size:15px;display:inline-block">${esc(opts.button)}</a></p>
<p style="font-size:12px;line-height:1.6;color:#8a7580">${esc(opts.footnote ?? "Kalau kamu tidak meminta email ini, abaikan saja.")}</p>
<p style="font-size:12px;color:#8a7580;word-break:break-all">${esc(opts.url)}</p>
</div></body></html>`;
  const text = `${opts.heading}\n\n${opts.body}\n\n${opts.button}: ${opts.url}\n\n${opts.footnote ?? "Kalau kamu tidak meminta email ini, abaikan saja."}`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [opts.to], subject: opts.subject, html, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("[email] Resend refused", res.status, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (err) {
    console.error("[email] send failed", err);
    return false;
  }
}

/** Absolute site origin for links in emails. */
export function siteUrl(path: string) {
  const base = configuredOrigin() ?? "http://localhost:3001";
  return `${base}${path}`;
}
