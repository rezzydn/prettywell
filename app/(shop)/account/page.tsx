import { redirect } from "next/navigation";
import { AccountView, type AccountData } from "@/components/account/account-view";
import { getCurrentCustomer, getMemberStatus } from "@/lib/customer-auth";
import { listMemberOrders } from "@/lib/customer-orders";
import { emailConfigured } from "@/lib/email";
import { TIER_LABEL, perkFor, perkLines } from "@/lib/membership";

export const metadata = { title: "Akun saya", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const NOTICES: Record<string, string> = {
  welcome: "Akunmu sudah jadi. Selamat datang di membership Prettywell.",
  reset: "Password baru disimpan. Kamu sudah masuk.",
  verified: "Email terkonfirmasi. Pesanan lama dengan email ini sudah ikut tercatat.",
};

export default async function AccountPage({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const me = await getCurrentCustomer();
  if (!me) redirect("/account/login?next=/account");

  const [status, recent] = await Promise.all([getMemberStatus(me), listMemberOrders(me, 5)]);
  const { rules, perk, purchases } = status;
  const remaining = rules.loyal.minOrders - purchases;
  const noticeKey = Object.keys(NOTICES).find((k) => searchParams[k]);

  const data: AccountData = {
    name: me.name,
    email: me.email,
    phone: me.phone.startsWith("62") ? `0${me.phone.slice(2)}` : me.phone,
    emailVerified: !!me.emailVerifiedAt,
    emailReady: emailConfigured(),
    purchases,
    spend: status.spend,
    perk,
    loyalAfter: rules.loyal.minOrders,
    nextTier:
      perk.tier === "TEMAN" && remaining > 0
        ? { name: TIER_LABEL.LOYAL, remaining, perk: perkLines(perkFor("LOYAL", rules.loyal.minOrders, rules)) }
        : null,
    orders: recent.orders,
    notice: noticeKey ? NOTICES[noticeKey] : null,
  };
  return <AccountView data={data} />;
}
