"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  LOCK_MESSAGE,
  PASSWORD_MIN,
  accountsEnabled,
  burnPasswordCheck,
  clearMemberSession,
  createCustomerToken,
  getCurrentCustomer,
  hashPassword,
  isLocked,
  peekCustomerToken,
  recordFailedLogin,
  setMemberSession,
  consumeCustomerToken,
  verifyPassword,
} from "@/lib/customer-auth";
import { emailConfigured, sendActionEmail, siteUrl } from "@/lib/email";
import { normalizePhone } from "@/lib/seller-applications";
import { addToNewsletter } from "@/lib/newsletter";

export type AccountField = "name" | "email" | "phone" | "password" | "current" | "token";
export type AccountState =
  | { ok: true; message: string; at: number }
  | { ok: false; message: string; errors?: Partial<Record<AccountField, string>> }
  | null;

const str = (form: FormData, key: string, max = 200) => String(form.get(key) ?? "").trim().slice(0, max);
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 254;
const CLOSED: AccountState = { ok: false, message: "Akun belum bisa dipakai sekarang. Coba lagi nanti." };

/** Only same-site paths, so ?next= can't send people to another website. */
function safeNext(raw: string) {
  return /^\/(?!\/)[^\s\\]*$/.test(raw) && !raw.startsWith("/admin") ? raw : "/account";
}

function passwordProblem(pw: string) {
  if (pw.length < PASSWORD_MIN) return `Minimal ${PASSWORD_MIN} karakter.`;
  if (pw.length > 200) return "Terlalu panjang.";
  return null;
}

async function sendVerifyEmail(customer: { id: string; email: string; name: string }) {
  if (!emailConfigured()) return false;
  const token = await createCustomerToken(customer.id, "VERIFY_EMAIL", 60 * 24);
  return sendActionEmail({
    to: customer.email,
    subject: "Konfirmasi email akun Prettywell",
    heading: `Halo ${customer.name.split(" ")[0]}, satu langkah lagi.`,
    body: "Konfirmasi emailmu supaya pesanan lama dengan email ini ikut tercatat di akunmu dan dihitung untuk tingkat membership.",
    button: "Konfirmasi email",
    url: siteUrl(`/account/verify?token=${token}`),
    footnote: "Link berlaku 24 jam. Kalau kamu tidak membuat akun Prettywell, abaikan email ini.",
  });
}

// ----- Register / login / logout --------------------------------------------------------

export async function registerCustomer(_prev: AccountState, form: FormData): Promise<AccountState> {
  if (!accountsEnabled()) return CLOSED;
  if (str(form, "website")) return { ok: false, message: "Tidak bisa mendaftar sekarang." }; // honeypot

  const name = str(form, "name", 80).replace(/\s+/g, " ");
  const email = str(form, "email", 254).toLowerCase();
  const phoneRaw = str(form, "phone", 32);
  const password = String(form.get("password") ?? "");
  const errors: Partial<Record<AccountField, string>> = {};
  if (name.length < 2) errors.name = "Isi nama lengkap.";
  if (!isEmail(email)) errors.email = "Email belum valid.";
  const phone = normalizePhone(phoneRaw);
  if (!phone) errors.phone = "Nomor HP belum valid, contoh 0812 3456 7890.";
  const pwErr = passwordProblem(password);
  if (pwErr) errors.password = pwErr;
  if (Object.keys(errors).length) return { ok: false, message: "Cek lagi isian yang ditandai.", errors };

  let customer;
  try {
    customer = await prisma.customer.create({
      data: { name, email, phone: phone!, passwordHash: await hashPassword(password) },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return {
        ok: false,
        message: "Email ini sudah punya akun.",
        errors: { email: "Sudah terdaftar. Masuk, atau pakai Lupa password." },
      };
    }
    console.error("[account] register failed", err);
    return { ok: false, message: "Gagal membuat akun. Coba lagi sebentar." };
  }

  // Ticked "send me tips & promos": join the newsletter. A failure here never blocks the account.
  if (form.get("newsletter") === "on") {
    await addToNewsletter(email, { locale: form.get("locale") === "en" ? "en" : "id", source: "register" })
      .then(() => revalidatePath("/admin/newsletter"))
      .catch((err) => console.error("[account] newsletter signup failed", err));
  }

  setMemberSession(customer);
  await sendVerifyEmail(customer).catch(() => false);
  redirect("/account?welcome=1");
}

export async function loginCustomer(_prev: AccountState, form: FormData): Promise<AccountState> {
  if (!accountsEnabled()) return CLOSED;
  const email = str(form, "email", 254).toLowerCase();
  const password = String(form.get("password") ?? "").slice(0, 200);
  const next = safeNext(str(form, "next", 300));
  const wrong: AccountState = { ok: false, message: "Email atau password salah." };
  if (!isEmail(email) || !password) return wrong;

  const customer = await prisma.customer.findUnique({ where: { email } });
  if (!customer) {
    await burnPasswordCheck(password);
    return wrong;
  }
  if (isLocked(customer)) return { ok: false, message: LOCK_MESSAGE };
  if (!(await verifyPassword(password, customer.passwordHash))) {
    await recordFailedLogin(customer);
    return wrong;
  }

  await prisma.customer.update({
    where: { id: customer.id },
    data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
  });
  setMemberSession(customer);
  redirect(next);
}

export async function logoutCustomer() {
  clearMemberSession();
  redirect("/");
}

// ----- Password reset ----------------------------------------------------------------------

export async function requestPasswordReset(_prev: AccountState, form: FormData): Promise<AccountState> {
  if (!accountsEnabled()) return CLOSED;
  const email = str(form, "email", 254).toLowerCase();
  if (!isEmail(email)) return { ok: false, message: "Email belum valid.", errors: { email: "Email belum valid." } };
  if (!emailConfigured()) {
    return { ok: false, message: "NO_EMAIL" }; // the page shows the WhatsApp fallback
  }

  const customer = await prisma.customer.findUnique({ where: { email } });
  if (customer) {
    // At most one email every 2 minutes per account.
    const recent = await prisma.customerToken.count({
      where: { customerId: customer.id, kind: "RESET_PASSWORD", createdAt: { gt: new Date(Date.now() - 120_000) } },
    });
    if (!recent) {
      const token = await createCustomerToken(customer.id, "RESET_PASSWORD", 60);
      await sendActionEmail({
        to: customer.email,
        subject: "Atur ulang password Prettywell",
        heading: "Atur ulang password",
        body: "Ketuk tombol di bawah untuk membuat password baru. Link berlaku 1 jam dan hanya bisa dipakai sekali.",
        button: "Buat password baru",
        url: siteUrl(`/account/reset?token=${token}`),
      });
    }
  }
  // Same answer whether or not the email has an account.
  return { ok: true, at: Date.now(), message: "Kalau email itu terdaftar, link untuk membuat password baru sudah kami kirim. Cek juga folder spam." };
}

export async function resetPassword(_prev: AccountState, form: FormData): Promise<AccountState> {
  if (!accountsEnabled()) return CLOSED;
  const raw = str(form, "token", 100);
  const password = String(form.get("password") ?? "");
  const pwErr = passwordProblem(password);
  if (pwErr) return { ok: false, message: pwErr, errors: { password: pwErr } };

  const token = await peekCustomerToken(raw, "RESET_PASSWORD");
  if (!token) return { ok: false, message: "Link ini sudah tidak berlaku. Minta link baru.", errors: { token: "expired" } };

  const passwordHash = await hashPassword(password);
  const updated = await prisma.$transaction(async (tx) => {
    if (!(await consumeCustomerToken(token.id, tx))) return null;
    return tx.customer.update({
      where: { id: token.customerId },
      data: { passwordHash, sessionVersion: { increment: 1 }, failedLogins: 0, lockedUntil: null },
    });
  });
  if (!updated) return { ok: false, message: "Link ini sudah dipakai. Minta link baru.", errors: { token: "used" } };

  setMemberSession(updated);
  redirect("/account?reset=1");
}

// ----- Signed-in account -----------------------------------------------------------------

export async function updateCustomerProfile(_prev: AccountState, form: FormData): Promise<AccountState> {
  const me = await getCurrentCustomer();
  if (!me) return { ok: false, message: "Sesi habis. Masuk lagi." };
  const name = str(form, "name", 80).replace(/\s+/g, " ");
  const phone = normalizePhone(str(form, "phone", 32));
  const errors: Partial<Record<AccountField, string>> = {};
  if (name.length < 2) errors.name = "Isi nama lengkap.";
  if (!phone) errors.phone = "Nomor HP belum valid, contoh 0812 3456 7890.";
  if (Object.keys(errors).length) return { ok: false, message: "Cek lagi isian yang ditandai.", errors };
  await prisma.customer.update({ where: { id: me.id }, data: { name, phone: phone! } });
  revalidatePath("/account");
  return { ok: true, at: Date.now(), message: "Profil disimpan." };
}

export async function changeCustomerPassword(_prev: AccountState, form: FormData): Promise<AccountState> {
  const me = await getCurrentCustomer();
  if (!me) return { ok: false, message: "Sesi habis. Masuk lagi." };
  const current = String(form.get("current") ?? "").slice(0, 200);
  const password = String(form.get("password") ?? "");
  if (isLocked(me)) return { ok: false, message: LOCK_MESSAGE };
  if (!(await verifyPassword(current, me.passwordHash))) {
    await recordFailedLogin(me);
    return { ok: false, message: "Password lama salah.", errors: { current: "Password lama salah." } };
  }
  const pwErr = passwordProblem(password);
  if (pwErr) return { ok: false, message: pwErr, errors: { password: pwErr } };
  const updated = await prisma.customer.update({
    where: { id: me.id },
    data: { passwordHash: await hashPassword(password), sessionVersion: { increment: 1 }, failedLogins: 0 },
  });
  setMemberSession(updated); // this device stays signed in; others are signed out
  return { ok: true, at: Date.now(), message: "Password diganti. Perangkat lain sudah dikeluarkan." };
}

export async function resendVerification(_prev: AccountState): Promise<AccountState> {
  const me = await getCurrentCustomer();
  if (!me) return { ok: false, message: "Sesi habis. Masuk lagi." };
  if (me.emailVerifiedAt) return { ok: true, at: Date.now(), message: "Email sudah terkonfirmasi." };
  if (!emailConfigured()) return { ok: false, message: "Konfirmasi email belum tersedia. Hubungi kami lewat WhatsApp." };
  const recent = await prisma.customerToken.count({
    where: { customerId: me.id, kind: "VERIFY_EMAIL", createdAt: { gt: new Date(Date.now() - 120_000) } },
  });
  if (!recent && !(await sendVerifyEmail(me))) return { ok: false, message: "Email gagal dikirim. Coba lagi sebentar." };
  return { ok: true, at: Date.now(), message: `Link konfirmasi dikirim ke ${me.email}.` };
}
