import { AdminPageHeader } from "@/components/admin/page-header";
import { AdminProfileForm } from "@/components/admin/admin-profile-form";
import { StudioLocationForm } from "@/components/admin/studio-location-form";
import { MembershipRulesForm } from "@/components/admin/membership-rules-form";
import { PromoBarForm } from "@/components/admin/promo-bar-form";
import { SocialLinksForm } from "@/components/admin/social-links-form";
import { SiteContactForm } from "@/components/admin/site-contact-form";
import { PromoPopupForm } from "@/components/admin/promo-popup-form";
import { getMembershipRules } from "@/lib/customer-auth";
import { getAdminProfile, getPromoBar, getPromoPopup, getSiteContact, getSocialLinks, getStudioLocation } from "@/lib/site-content";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pengaturan" };

/** Only settings that actually save live here; each card has its own save button. */
export default async function AdminSettingsPage() {
  await requireAdmin();
  const [studio, profile, rules, promo, socials, contact, popup] = await Promise.all([
    getStudioLocation(),
    getAdminProfile(),
    getMembershipRules(),
    getPromoBar(),
    getSocialLinks(),
    getSiteContact(),
    getPromoPopup(),
  ]);
  const username = process.env.ADMIN_USER || "admin";
  return (
    <div className="max-w-[860px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Pengaturan"
        title="Pengaturan"
        description="Profil admin, aturan membership, promo, kontak toko, media sosial, dan lokasi studio. Setiap bagian disimpan dengan tombolnya sendiri."
      />

      <div className="space-y-6">
        <SettingsCard id="profil" title="Profil admin" subtitle="Nama dan kontak yang tampil di studio.">
          <AdminProfileForm initial={profile} username={username} />
        </SettingsCard>

        <SettingsCard id="membership" title="Membership" subtitle="Diskon dan gratis ongkir tiap tingkat, dipakai otomatis di checkout.">
          <MembershipRulesForm initial={rules} />
        </SettingsCard>

        <SettingsCard id="promo-bar" title="Promo bar" subtitle="Pesan bergilir di strip atas, di semua halaman toko.">
          <PromoBarForm initial={promo} />
        </SettingsCard>

        <SettingsCard id="popup" title="Pop-up promo" subtitle="Dialog promosi di tengah layar saat pertama kali membuka beranda.">
          <PromoPopupForm initial={popup} />
        </SettingsCard>

        <SettingsCard id="kontak" title="Kontak toko" subtitle="WhatsApp dan email yang dilihat pembeli di seluruh toko.">
          <SiteContactForm initial={contact} />
        </SettingsCard>

        <SettingsCard id="sosial" title="Media sosial" subtitle="Ikon di bagian bawah footer.">
          <SocialLinksForm initial={socials} />
        </SettingsCard>

        <SettingsCard id="lokasi" title="Lokasi studio" subtitle="Tampil di halaman Kontak: nama, alamat, dan peta Google Maps.">
          <StudioLocationForm initial={studio} />
        </SettingsCard>
      </div>
    </div>
  );
}

function SettingsCard({
  id,
  title,
  subtitle,
  children,
}: {
  id: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 bg-paper border border-line">
      <div className="px-5 lg:px-6 py-4 border-b border-line">
        <h2 id={`${id}-h`} className="font-display text-[18px] tracking-tight">
          {title}
        </h2>
        {subtitle && <p className="text-[12px] text-ink-soft mt-0.5">{subtitle}</p>}
      </div>
      <div className="px-5 lg:px-6 py-5">{children}</div>
    </section>
  );
}
