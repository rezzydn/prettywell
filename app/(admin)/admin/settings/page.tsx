import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/page-header";
import { adminUser } from "@/lib/admin-data";

export const metadata = { title: "Pengaturan" };

export default function AdminSettingsPage() {
  return (
    <div className="max-w-[1080px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Workspace"
        title="Pengaturan"
        description="Profil, preferensi, dan informasi toko."
        actions={
          <Button size="sm" variant="primary" shape="square">
            <Save className="h-3.5 w-3.5" />
            Simpan perubahan
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8">
        {/* Side nav */}
        <nav aria-label="Settings sections" className="space-y-1 text-[13px]">
          {[
            { key: "profile", label: "Profil admin", active: true },
            { key: "store", label: "Toko" },
            { key: "tax", label: "Pajak & legal" },
            { key: "shipping", label: "Pengiriman" },
            { key: "notifications", label: "Notifikasi" },
            { key: "team", label: "Tim & izin" },
            { key: "danger", label: "Zona berbahaya" },
          ].map((s) => (
            <button
              key={s.key}
              className={
                "w-full text-left px-3 h-9 inline-flex items-center transition-colors " +
                (s.active
                  ? "bg-paper border border-line text-ink"
                  : "text-ink-soft hover:text-ink hover:bg-bone/60")
              }
            >
              {s.label}
            </button>
          ))}
        </nav>

        {/* Form */}
        <section className="space-y-6">
          <SettingsCard title="Profil admin" subtitle="Informasi yang tampil di studio.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Nama lengkap" defaultValue={adminUser.name} />
              <Field label="Email" type="email" defaultValue={adminUser.email} />
              <Field label="Peran" defaultValue={adminUser.role} disabled />
              <Field label="Telepon" defaultValue="+62 811 354 488" />
            </div>
          </SettingsCard>

          <SettingsCard title="Tampilan" subtitle="Bahasa default & format angka.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select label="Bahasa default" options={["Indonesia", "English"]} />
              <Select label="Mata uang" options={["IDR (Rp)", "USD ($)"]} />
              <Select label="Format tanggal" options={["10 Mei 2026", "2026-05-10", "10/05/2026"]} />
              <Select label="Zona waktu" options={["Asia/Jakarta (WIB)", "Asia/Makassar (WITA)"]} />
            </div>
          </SettingsCard>

          <SettingsCard title="Toko" subtitle="Identitas studio & informasi kontak.">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Nama toko" defaultValue="Prettywell" />
              <Field label="Domain" defaultValue="prettywell.co" />
              <Field label="Kota" defaultValue="Kediri" />
              <Field label="Provinsi" defaultValue="Jawa Timur" />
            </div>
            <div className="mt-4">
              <Field
                label="Alamat lengkap"
                defaultValue="Jl. Hayam Wuruk No. 8, Dandangan, Kota Kediri, Jawa Timur 64129"
              />
            </div>
          </SettingsCard>

          <SettingsCard
            title="Zona berbahaya"
            subtitle="Tindakan permanen yang tidak bisa dibatalkan."
            danger
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="text-[14px] font-medium text-ink">Nonaktifkan akun admin</div>
                <p className="text-[12px] text-ink-soft mt-1 max-w-md">
                  Akun yang dinonaktifkan akan kehilangan akses ke seluruh studio. Aksi ini bisa
                  dipulihkan oleh Owner dalam 30 hari.
                </p>
              </div>
              <button
                type="button"
                className="h-9 px-4 border border-brand/30 text-brand hover:bg-brand-soft transition-colors text-[13px]"
              >
                Nonaktifkan
              </button>
            </div>
          </SettingsCard>
        </section>
      </div>
    </div>
  );
}

function SettingsCard({
  title,
  subtitle,
  danger,
  children,
}: {
  title: string;
  subtitle?: string;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={
        "bg-paper border " + (danger ? "border-brand/25" : "border-line")
      }
    >
      <div className="px-5 lg:px-6 py-4 border-b border-line">
        <div className="font-display text-[18px] tracking-tight">{title}</div>
        {subtitle && <p className="text-[12px] text-ink-soft mt-0.5">{subtitle}</p>}
      </div>
      <div className="px-5 lg:px-6 py-5">{children}</div>
    </div>
  );
}

function Field({
  label,
  defaultValue,
  type = "text",
  disabled,
}: {
  label: string;
  defaultValue?: string;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] uppercase tracking-[0.18em] text-ink-soft font-medium mb-1.5">
        {label}
      </span>
      <input
        type={type}
        defaultValue={defaultValue}
        disabled={disabled}
        className="w-full h-10 px-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors disabled:bg-bone/60 disabled:text-ink-soft"
      />
    </label>
  );
}

function Select({ label, options }: { label: string; options: string[] }) {
  return (
    <label className="block">
      <span className="block text-[11px] uppercase tracking-[0.18em] text-ink-soft font-medium mb-1.5">
        {label}
      </span>
      <select className="w-full h-10 px-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors">
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
