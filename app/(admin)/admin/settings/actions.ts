"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { STUDIO_KEY } from "@/lib/site-content";
import { coordsFromMapsUrl, isGoogleMapsUrl, type StudioLocation } from "@/lib/studio-location";
import { PROFILE_KEY, PROFILE_LIMITS, type AdminProfile } from "@/lib/admin-profile";
import { normalizePhone } from "@/lib/seller-applications";
import { RULES_KEY, resolveRules, type MembershipRules } from "@/lib/membership";
import { POPUP_KEY, POPUP_LIMITS, cleanCode, resolvePromoPopup, type PromoPopup } from "@/lib/promo-popup";
import {
  CONTACT_KEY,
  cleanEmail,
  normalizeWhatsApp,
  type SiteContact,
  PROMO_KEY,
  PROMO_LIMITS,
  SOCIAL_KEY,
  SOCIALS,
  cleanHref,
  cleanSocialUrl,
  type PromoBarContent,
  type PromoMessage,
  type SocialLinks,
} from "@/lib/site-chrome";

export type StudioSaveState =
  | { ok: boolean; message: string; at?: number; location?: StudioLocation }
  | null;

/**
 * Follows a Google Maps share link (maps.app.goo.gl/…) to the full URL, one hop at a time,
 * refusing any hop that leaves Google Maps. Returns the last URL reached.
 */
async function expandMapsUrl(url: string): Promise<string> {
  let current = url;
  for (let hop = 0; hop < 5; hop++) {
    if (coordsFromMapsUrl(current)) return current;
    const res = await fetch(current, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(6000),
      headers: { "user-agent": "Mozilla/5.0 (compatible; site-settings)" },
    });
    const next = res.headers.get("location");
    if (!next) return current;
    const resolved = new URL(next, current).toString();
    if (!isGoogleMapsUrl(resolved)) return current;
    current = resolved;
  }
  return current;
}

export async function saveStudioLocation(_prev: StudioSaveState, form: FormData): Promise<StudioSaveState> {
  await assertAdmin();

  const name = String(form.get("name") ?? "").trim().slice(0, 120);
  const address = String(form.get("address") ?? "").trim().slice(0, 300);
  const mapsUrl = String(form.get("mapsUrl") ?? "").trim().slice(0, 500);

  if (!name || !address) return { ok: false, message: "Nama dan alamat studio wajib diisi." };
  if (!isGoogleMapsUrl(mapsUrl)) {
    return {
      ok: false,
      message: "Link harus dari Google Maps, misalnya https://maps.app.goo.gl/… (Bagikan → Salin link).",
    };
  }

  let coords: { lat: number; lng: number } | null = null;
  try {
    coords = coordsFromMapsUrl(await expandMapsUrl(mapsUrl));
  } catch (err) {
    console.error("[settings] could not expand maps link", err);
  }

  const location: StudioLocation = { name, address, mapsUrl, lat: coords?.lat ?? null, lng: coords?.lng ?? null };

  try {
    await prisma.siteContent.upsert({
      where: { key: STUDIO_KEY },
      create: { key: STUDIO_KEY, value: location as unknown as Prisma.InputJsonObject },
      update: { value: location as unknown as Prisma.InputJsonObject },
    });
  } catch (err) {
    console.error("[settings] studio save failed", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi sebentar." };
  }

  revalidatePath("/contact");
  revalidatePath("/admin/settings");
  return {
    ok: true,
    at: Date.now(),
    location,
    message: coords
      ? "Lokasi studio disimpan. Peta di halaman Kontak sudah diperbarui."
      : "Disimpan, tapi titik peta tidak terbaca dari link ini. Peta akan mencari berdasarkan alamat.",
  };
}

export type ProfileSaveState =
  | { ok: true; message: string; at: number; profile: AdminProfile }
  | { ok: false; message: string; field?: "name" | "email" | "phone" }
  | null;

export async function saveAdminProfile(_prev: ProfileSaveState, form: FormData): Promise<ProfileSaveState> {
  await assertAdmin();

  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ").slice(0, PROFILE_LIMITS.name);
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, PROFILE_LIMITS.email);
  const phoneRaw = String(form.get("phone") ?? "").trim();

  if (name.length < 2) return { ok: false, field: "name", message: "Isi nama lengkap (minimal 2 huruf)." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, field: "email", message: "Email belum valid." };
  const phone = phoneRaw ? normalizePhone(phoneRaw) : "";
  if (phone === null) {
    return { ok: false, field: "phone", message: "Nomor telepon belum valid. Contoh: 0811 354 488." };
  }

  const profile: AdminProfile = { name, email, phone };
  try {
    await prisma.siteContent.upsert({
      where: { key: PROFILE_KEY },
      create: { key: PROFILE_KEY, value: profile as unknown as Prisma.InputJsonObject },
      update: { value: profile as unknown as Prisma.InputJsonObject },
    });
  } catch (err) {
    console.error("[settings] profile save failed", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi sebentar." };
  }

  // The name shows in the sidebar on every studio page.
  revalidatePath("/admin", "layout");
  return { ok: true, at: Date.now(), profile, message: "Profil disimpan." };
}

export type RulesSaveState = { ok: boolean; message: string; at?: number; rules?: MembershipRules } | null;

/** Tier discounts used at checkout. Blank free-shipping minimum = no free shipping for that tier. */
export async function saveMembershipRules(_prev: RulesSaveState, form: FormData): Promise<RulesSaveState> {
  await assertAdmin();
  const num = (k: string) => String(form.get(k) ?? "").replace(/[^\d]/g, "");
  const raw = {
    teman: { firstOrderPct: num("temanPct") },
    loyal: { minOrders: num("loyalMin"), pct: num("loyalPct"), freeShipMin: num("loyalShip") || null },
    inner: { pct: num("innerPct"), freeShipMin: num("innerShip") || null },
  };
  for (const [label, v] of [["Diskon Teman", raw.teman.firstOrderPct], ["Diskon Loyal", raw.loyal.pct], ["Diskon Inner Circle", raw.inner.pct]] as const) {
    if (v === "" || Number(v) > 50) return { ok: false, message: `${label} harus 0 sampai 50%.` };
  }
  if (!(Number(raw.loyal.minOrders) >= 1 && Number(raw.loyal.minOrders) <= 50)) {
    return { ok: false, message: "Jumlah pembelian untuk Loyal harus 1 sampai 50." };
  }
  const rules = resolveRules(raw);
  try {
    await prisma.siteContent.upsert({
      where: { key: RULES_KEY },
      create: { key: RULES_KEY, value: rules as unknown as Prisma.InputJsonObject },
      update: { value: rules as unknown as Prisma.InputJsonObject },
    });
  } catch (err) {
    console.error("[settings] membership rules save failed", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi sebentar." };
  }
  revalidatePath("/admin/settings");
  revalidatePath("/account");
  revalidatePath("/checkout");
  return { ok: true, at: Date.now(), rules, message: "Aturan membership disimpan. Berlaku untuk checkout berikutnya." };
}

export type PromoSaveState = { ok: boolean; message: string; at?: number; row?: number; content?: PromoBarContent } | null;

/**
 * The promo bar's messages arrive as one JSON field (the editor keeps the list in order).
 * Fully empty rows are dropped; a row with only English or only a link must get Indonesian text.
 */
export async function savePromoBar(_prev: PromoSaveState, form: FormData): Promise<PromoSaveState> {
  await assertAdmin();
  const enabled = form.get("enabled") === "on";
  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get("messages") ?? "[]"));
  } catch {
    return { ok: false, message: "Data pesan tidak terbaca. Muat ulang halaman lalu coba lagi." };
  }
  if (!Array.isArray(raw)) return { ok: false, message: "Data pesan tidak terbaca. Muat ulang halaman lalu coba lagi." };

  const messages: PromoMessage[] = [];
  for (let i = 0; i < raw.length; i++) {
    const o = (raw[i] ?? {}) as Record<string, unknown>;
    const text = (k: string) => (typeof o[k] === "string" ? (o[k] as string).replace(/\s+/g, " ").trim() : "");
    const id = text("id");
    const en = text("en");
    const hrefRaw = text("href");
    if (!id && !en && !hrefRaw) continue;
    const row = i + 1;
    if (!id) return { ok: false, row, message: `Pesan ${row}: isi teks Indonesia.` };
    if (id.length > PROMO_LIMITS.text || en.length > PROMO_LIMITS.text) {
      return { ok: false, row, message: `Pesan ${row}: maksimal ${PROMO_LIMITS.text} karakter supaya muat di layar HP.` };
    }
    const href = cleanHref(hrefRaw);
    if (href === null) {
      return { ok: false, row, message: `Pesan ${row}: link harus diawali / (halaman di situs ini) atau https://.` };
    }
    messages.push({ id, en, href });
  }
  if (messages.length > PROMO_LIMITS.messages) {
    return { ok: false, message: `Maksimal ${PROMO_LIMITS.messages} pesan.` };
  }
  if (enabled && messages.length === 0) {
    return { ok: false, message: "Tambahkan minimal satu pesan, atau matikan promo bar." };
  }

  const content: PromoBarContent = { enabled, messages };
  try {
    await prisma.siteContent.upsert({
      where: { key: PROMO_KEY },
      create: { key: PROMO_KEY, value: content as unknown as Prisma.InputJsonObject },
      update: { value: content as unknown as Prisma.InputJsonObject },
    });
  } catch (err) {
    console.error("[settings] promo bar save failed", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi sebentar." };
  }
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now(), content, message: enabled ? "Promo bar disimpan." : "Promo bar disimpan dan disembunyikan." };
}

export type SocialSaveState = { ok: boolean; message: string; at?: number; field?: string; links?: SocialLinks } | null;

/** Footer icons. A blank field hides that icon. */
export async function saveSocialLinks(_prev: SocialSaveState, form: FormData): Promise<SocialSaveState> {
  await assertAdmin();
  const links = {} as SocialLinks;
  for (const s of SOCIALS) {
    const v = cleanSocialUrl(s.key, String(form.get(s.key) ?? ""));
    if (v === null) {
      return { ok: false, field: s.key, message: `Link ${s.label} belum valid. Contoh: ${s.example}` };
    }
    links[s.key] = v;
  }
  try {
    await prisma.siteContent.upsert({
      where: { key: SOCIAL_KEY },
      create: { key: SOCIAL_KEY, value: links as unknown as Prisma.InputJsonObject },
      update: { value: links as unknown as Prisma.InputJsonObject },
    });
  } catch (err) {
    console.error("[settings] social links save failed", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi sebentar." };
  }
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now(), links, message: "Link media sosial disimpan." };
}

export type ContactSaveState = { ok: boolean; message: string; at?: number; field?: "whatsapp" | "email"; contact?: SiteContact } | null;

/** The shop's WhatsApp and email, used in the footer, Kontak, order and tracking pages. */
export async function saveSiteContact(_prev: ContactSaveState, form: FormData): Promise<ContactSaveState> {
  await assertAdmin();
  const whatsapp = normalizeWhatsApp(String(form.get("whatsapp") ?? ""));
  if (!whatsapp) return { ok: false, field: "whatsapp", message: "Nomor WhatsApp belum valid. Contoh: 0811 354 488." };
  const email = cleanEmail(String(form.get("email") ?? ""));
  if (!email) return { ok: false, field: "email", message: "Email belum valid. Contoh: halo@prettywell.shop." };

  const contact: SiteContact = { whatsapp, email };
  try {
    await prisma.siteContent.upsert({
      where: { key: CONTACT_KEY },
      create: { key: CONTACT_KEY, value: contact as unknown as Prisma.InputJsonObject },
      update: { value: contact as unknown as Prisma.InputJsonObject },
    });
  } catch (err) {
    console.error("[settings] site contact save failed", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi sebentar." };
  }
  revalidatePath("/", "layout");
  return { ok: true, at: Date.now(), contact, message: "Kontak toko disimpan." };
}

export type PopupSaveState = { ok: boolean; message: string; note?: string; at?: number; field?: string; popup?: PromoPopup } | null;

/** Homepage pop-up. "showAgain" bumps the version so people who closed the old one see this one. */
export async function savePromoPopup(_prev: PopupSaveState, form: FormData): Promise<PopupSaveState> {
  await assertAdmin();
  const get = (k: string, max: number) => String(form.get(k) ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  const pair = (k: string, max: number) => ({ id: get(`${k}Id`, max), en: get(`${k}En`, max) });

  const enabled = form.get("enabled") === "on";
  const title = pair("title", POPUP_LIMITS.title);
  if (!title.id) return { ok: false, field: "titleId", message: "Isi judul (Indonesia)." };
  const ctaHref = cleanHref(get("ctaHref", 200));
  if (ctaHref === null) return { ok: false, field: "ctaHref", message: "Link tombol harus diawali / (halaman di situs ini) atau https://." };
  const delay = Number(get("delay", 3) || "0");
  if (!Number.isInteger(delay) || delay < 0 || delay > POPUP_LIMITS.delayMax) {
    return { ok: false, field: "delay", message: `Jeda muncul 0 sampai ${POPUP_LIMITS.delayMax} detik.` };
  }
  const code = cleanCode(get("code", POPUP_LIMITS.code));
  const image = get("image", 300);

  let current: PromoPopup | null = null;
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: POPUP_KEY } });
    current = row ? resolvePromoPopup(row.value) : null;
  } catch {
    /* treat as first save */
  }
  const version = (current?.version ?? 1) + (form.get("showAgain") === "on" ? 1 : 0);

  const popup: PromoPopup = {
    enabled,
    version,
    image,
    eyebrow: pair("eyebrow", POPUP_LIMITS.eyebrow),
    title,
    body: pair("body", POPUP_LIMITS.body),
    code,
    ctaLabel: pair("cta", POPUP_LIMITS.cta),
    ctaHref,
    delay,
  };

  // A code that doesn't work at checkout would be a broken promise; warn, but still save.
  let note: string | undefined;
  if (code) {
    const promo = await prisma.promoCode.findUnique({ where: { code }, select: { isActive: true, endsAt: true } }).catch(() => null);
    if (!promo) note = `Kode ${code} belum ada di menu Diskon, jadi belum bisa dipakai pembeli.`;
    else if (!promo.isActive || (promo.endsAt && promo.endsAt < new Date())) note = `Kode ${code} sedang tidak aktif di menu Diskon.`;
  }

  try {
    await prisma.siteContent.upsert({
      where: { key: POPUP_KEY },
      create: { key: POPUP_KEY, value: popup as unknown as Prisma.InputJsonObject },
      update: { value: popup as unknown as Prisma.InputJsonObject },
    });
  } catch (err) {
    console.error("[settings] popup save failed", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi sebentar." };
  }
  revalidatePath("/");
  return {
    ok: true,
    at: Date.now(),
    popup,
    note,
    message: !enabled ? "Pop-up disimpan dan dimatikan." : version > (current?.version ?? 1) ? "Pop-up disimpan. Akan muncul lagi untuk semua pengunjung." : "Pop-up disimpan.",
  };
}
