import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { peekCustomerToken, consumeCustomerToken } from "@/lib/customer-auth";

export const metadata = { title: "Konfirmasi email", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Opening the emailed link confirms the address (harmless if a mail scanner opens it first). */
export default async function VerifyPage({ searchParams }: { searchParams: { token?: string } }) {
  const token = (searchParams.token ?? "").slice(0, 100);
  const t = token ? await peekCustomerToken(token, "VERIFY_EMAIL").catch(() => null) : null;
  if (t) {
    const ok = await prisma.$transaction(async (tx) => {
      if (!(await consumeCustomerToken(t.id, tx))) return false;
      await tx.customer.update({ where: { id: t.customerId }, data: { emailVerifiedAt: new Date() } });
      return true;
    });
    if (ok) redirect("/account?verified=1");
  }
  return (
    <section className="container-bleed py-24">
      <div className="mx-auto max-w-md text-center">
        <h1 className="font-display text-4xl tracking-tight">Link sudah tidak berlaku</h1>
        <p className="mt-3 text-ink-muted">
          Link konfirmasi ini sudah dipakai atau kedaluwarsa. Masuk ke akunmu untuk mengirim link baru.
        </p>
        <Link href="/account" className="mt-8 inline-flex h-12 items-center rounded-full bg-brand px-6 text-sm font-medium text-paper hover:bg-brand-ink">
          Ke akun saya
        </Link>
      </div>
    </section>
  );
}
