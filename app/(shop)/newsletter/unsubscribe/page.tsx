import Link from "next/link";
import { prisma } from "@/lib/db";
import { UnsubscribeForm } from "@/components/home/unsubscribe-form";

export const metadata = { title: "Berhenti berlangganan", robots: { index: false } };
export const dynamic = "force-dynamic";

/** a****@gmail.com: enough to recognise, not enough to read off a forwarded link. */
function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  return `${user.slice(0, 1)}${"•".repeat(Math.max(2, Math.min(6, user.length - 1)))}@${domain}`;
}

export default async function UnsubscribePage({ searchParams }: { searchParams: { token?: string } }) {
  const token = (searchParams.token ?? "").slice(0, 100);
  let row: { email: string; status: "SUBSCRIBED" | "UNSUBSCRIBED" } | null = null;
  try {
    if (token) row = await prisma.newsletterSubscriber.findUnique({ where: { token }, select: { email: true, status: true } });
  } catch (err) {
    console.error("[newsletter] unsubscribe lookup failed", err);
  }

  return (
    <section className="container-bleed py-24">
      <div className="mx-auto max-w-md text-center">
        {!row ? (
          <>
            <h1 className="font-display text-4xl tracking-tight">Link tidak valid</h1>
            <p className="mt-3 text-ink-muted">
              Link ini tidak kami kenali. Pakai link di bagian bawah email newsletter terbaru, atau hubungi kami lewat WhatsApp.
            </p>
            <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-brand px-6 text-sm font-medium text-paper hover:bg-brand-ink">
              Ke beranda
            </Link>
          </>
        ) : row.status === "UNSUBSCRIBED" ? (
          <>
            <h1 className="font-display text-4xl tracking-tight">Sudah berhenti</h1>
            <p className="mt-3 text-ink-muted">
              {maskEmail(row.email)} sudah tidak menerima newsletter dari kami. Mau kembali? Daftar lagi di beranda kapan saja.
            </p>
            <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-brand px-6 text-sm font-medium text-paper hover:bg-brand-ink">
              Ke beranda
            </Link>
          </>
        ) : (
          <UnsubscribeForm token={token} email={maskEmail(row.email)} />
        )}
      </div>
    </section>
  );
}
