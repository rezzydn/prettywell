"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { OrderList, type AccountOrder } from "@/components/account/account-view";

/** Every order on the account, newest first. */
export function OrdersView({ orders, page, pages, verified }: { orders: AccountOrder[]; page: number; pages: number; verified: boolean }) {
  const { locale } = useLocale();
  const id = locale === "id";
  return (
    <section className="container-bleed pb-20 pt-10 lg:pb-28 lg:pt-14">
      <Link href="/account" className="inline-flex min-h-10 items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {id ? "Akun saya" : "My account"}
      </Link>
      <h1 className="mt-4 font-display text-4xl tracking-tight md:text-6xl">{id ? "Pesanan saya" : "My orders"}</h1>
      {!verified && (
        <p className="mt-3 max-w-2xl text-sm text-ink-muted">
          {id
            ? "Pesanan lama sebagai tamu dengan email yang sama muncul di sini setelah emailmu dikonfirmasi."
            : "Earlier guest orders with the same email appear here once your email is confirmed."}
        </p>
      )}
      {orders.length ? (
        <OrderList orders={orders} />
      ) : (
        <p className="mt-8 text-ink-muted">{id ? "Belum ada pesanan." : "No orders yet."}</p>
      )}
      {pages > 1 && (
        <nav aria-label={id ? "Halaman" : "Pages"} className="mt-8 flex items-center gap-4 text-sm">
          {page > 1 && <Link href={`/account/orders?page=${page - 1}`} className="text-brand link-underline">{id ? "Sebelumnya" : "Previous"}</Link>}
          <span className="tabular-nums text-ink-soft">{page} / {pages}</span>
          {page < pages && <Link href={`/account/orders?page=${page + 1}`} className="text-brand link-underline">{id ? "Berikutnya" : "Next"}</Link>}
        </nav>
      )}
    </section>
  );
}
