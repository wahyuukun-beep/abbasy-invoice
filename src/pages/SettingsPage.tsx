import React, { useState, useRef } from 'react';
import { PageRoute } from '../types';
import { AppSettings } from '../hooks/useAppStore';
import {
  Building2,
  Receipt,
  CreditCard,
  Palette,
  Save,
  CheckCircle2,
  ShieldCheck,
  Upload,
  Trash2,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react';

interface SettingsPageProps {
  onNavigate: (route: PageRoute) => void;
  settings: AppSettings;
  onSave: (updated: AppSettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  onNavigate,
  settings,
  onSave,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'bank' | 'invoice' | 'branding'>('profile');
  const [form, setForm] = useState<AppSettings>({ ...settings });
  const [isSaved, setIsSaved] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updateField = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setLogoError('Format file harus berupa gambar (PNG, JPG, SVG, atau WebP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Ukuran logo maksimal 2 MB agar penyimpanan tetap ringan.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('logoUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const tabs = [
    { id: 'profile', label: 'Profil & Logo Bisnis', icon: Building2 },
    { id: 'bank', label: 'Rekening Pembayaran', icon: CreditCard },
    { id: 'invoice', label: 'Preferensi Faktur', icon: Receipt },
    { id: 'branding', label: 'Identitas Visual', icon: Palette },
  ] as const;

  const inputCls =
    'w-full px-3 py-2 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:border-[#00A8BF] focus:outline-none focus:ring-2 focus:ring-[#00A8BF]/10';

  return (
    <div className="space-y-6">
      {/* Save Success Alert */}
      {isSaved && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Pengaturan berhasil disimpan ke LocalStorage dan akan diterapkan pada faktur baru serta pratinjau PDF.</span>
        </div>
      )}

      {/* Main Settings Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Tab Navigation */}
        <div className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-xs space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-[#00A8BF] text-white shadow-xs shadow-[#00A8BF]/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-100 px-3 pb-2">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Penyimpanan Lokal Aktif</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Data tetap aman meskipun halaman di-refresh.
            </p>
          </div>
        </div>

        {/* Tab Form Content */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-3 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6"
        >
          {/* TAB 1: Profil & Logo Bisnis */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-sm text-[#20292D]">
                  Identitas Usaha & Logo Bisnis
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Logo dan informasi ini akan ditampilkan pada header faktur dan PDF yang Anda unduh.
                </p>
              </div>

              {/* Logo Upload */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                    {form.logoUrl ? (
                      <img
                        src={form.logoUrl}
                        alt="Logo Bisnis"
                        className="w-full h-full object-contain p-1.5"
                      />
                    ) : (
                      <ImageIcon className="w-7 h-7 text-slate-300" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800">Logo Bisnis / Studio</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Format PNG, JPG, atau SVG (maks. 2 MB). Disarankan latar transparan.
                    </p>
                    {logoError && (
                      <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {logoError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{form.logoUrl ? 'Ganti Logo' : 'Unggah Logo'}</span>
                  </button>
                  {form.logoUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('logoUrl', '')}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                      title="Hapus Logo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Business Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nama Usaha / Studio Kreatif
                  </label>
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) => updateField('businessName', e.target.value)}
                    placeholder="cth. Abbasy Creative Studio"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nama Pemilik / Freelancer
                  </label>
                  <input
                    type="text"
                    value={form.ownerName}
                    onChange={(e) => updateField('ownerName', e.target.value)}
                    placeholder="cth. Ahmad Abbasy"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Email Resmi
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="halo@bisnisanda.id"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nomor Telepon / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+62 812-3456-7890"
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Alamat Bisnis Lengkap
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="Jl. Senopati No. 88, Kebayoran Baru"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Kota & Provinsi
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="Jakarta Selatan, DKI Jakarta"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Kode Pos
                  </label>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => updateField('postalCode', e.target.value)}
                    placeholder="12190"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    NPWP (Opsional)
                  </label>
                  <input
                    type="text"
                    value={form.npwp}
                    onChange={(e) => updateField('npwp', e.target.value)}
                    placeholder="00.000.000.0-000.000"
                    className={`${inputCls} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Website (Opsional)
                  </label>
                  <input
                    type="text"
                    value={form.website}
                    onChange={(e) => updateField('website', e.target.value)}
                    placeholder="www.bisnisanda.id"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Rekening Pembayaran */}
          {activeTab === 'bank' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-sm text-[#20292D]">
                  Rekening Bank Penerima Pembayaran
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Rekening utama akan otomatis terisi setiap kali Anda membuat faktur baru.
                </p>
              </div>

              {/* Primary Bank */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-4">
                <div className="text-xs font-bold text-[#00A8BF] uppercase tracking-wider">
                  Rekening Utama
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Nama Bank
                    </label>
                    <input
                      type="text"
                      value={form.primaryBankName}
                      onChange={(e) => updateField('primaryBankName', e.target.value)}
                      placeholder="cth. Bank Central Asia (BCA)"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Nomor Rekening
                    </label>
                    <input
                      type="text"
                      value={form.primaryBankAccount}
                      onChange={(e) => updateField('primaryBankAccount', e.target.value)}
                      placeholder="827-092-1144"
                      className={`${inputCls} font-mono`}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Nama Pemilik Rekening (Atas Nama)
                    </label>
                    <input
                      type="text"
                      value={form.primaryBankHolder}
                      onChange={(e) => updateField('primaryBankHolder', e.target.value)}
                      placeholder="Sesuai buku tabungan"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              {/* Secondary Bank */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-4">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Rekening Sekunder (Opsional)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Nama Bank
                    </label>
                    <input
                      type="text"
                      value={form.secondaryBankName}
                      onChange={(e) => updateField('secondaryBankName', e.target.value)}
                      placeholder="cth. Bank Mandiri"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Nomor Rekening
                    </label>
                    <input
                      type="text"
                      value={form.secondaryBankAccount}
                      onChange={(e) => updateField('secondaryBankAccount', e.target.value)}
                      placeholder="137-00-1928374-1"
                      className={`${inputCls} font-mono`}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Nama Pemilik Rekening (Atas Nama)
                    </label>
                    <input
                      type="text"
                      value={form.secondaryBankHolder}
                      onChange={(e) => updateField('secondaryBankHolder', e.target.value)}
                      placeholder="Sesuai buku tabungan"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Preferensi Faktur */}
          {activeTab === 'invoice' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-sm text-[#20292D]">
                  Format & Kebijakan Penagihan Default
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pengaturan bawaan saat Anda membuka halaman Buat Faktur Baru.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Awalan Nomor Faktur
                  </label>
                  <input
                    type="text"
                    value={form.invoicePrefix}
                    onChange={(e) => updateField('invoicePrefix', e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Format standar: <strong className="font-mono text-slate-600">INV-2026-0043</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Standar Jatuh Tempo (Hari)
                  </label>
                  <select
                    value={form.defaultDueDays}
                    onChange={(e) => updateField('defaultDueDays', parseInt(e.target.value, 10))}
                    className={inputCls}
                  >
                    <option value={0}>Langsung Lunas (0 Hari)</option>
                    <option value={7}>7 Hari Kalender (Net 7)</option>
                    <option value={14}>14 Hari Kalender (Net 14)</option>
                    <option value={30}>30 Hari Kalender (Net 30)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Tarif PPN Bawaan (%)
                  </label>
                  <select
                    value={form.defaultTaxRate}
                    onChange={(e) => updateField('defaultTaxRate', parseFloat(e.target.value))}
                    className={inputCls}
                  >
                    <option value={0}>0% (Bebas PPN / Non-PKP)</option>
                    <option value={11}>11% (Tarif PPN Standar)</option>
                    <option value={12}>12% (Tarif Penyesuaian)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Identitas Visual */}
          {activeTab === 'branding' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-sm text-[#20292D]">
                  Warna Merek & Tipografi ABBASY INVOICE
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Palet warna konsisten yang diterapkan pada dashboard dan dokumen PDF.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 flex items-center gap-3">
                  <div className="w-12 h-10 rounded-lg bg-[#00A8BF] shadow-sm flex items-center justify-center text-white font-bold text-[10px]">
                    #00A8BF
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#20292D]">Warna Primer (Teal)</div>
                    <div className="text-[11px] text-slate-500">Tombol aksi utama & aksen faktur</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 flex items-center gap-3">
                  <div className="w-12 h-10 rounded-lg bg-[#FF8A3D] shadow-sm flex items-center justify-center text-white font-bold text-[10px]">
                    #FF8A3D
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#20292D]">Warna Sekunder (Orange)</div>
                    <div className="text-[11px] text-slate-500">Status menunggu & highlight</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 flex items-center gap-3">
                  <div className="w-12 h-10 rounded-lg bg-[#0B0D0F] shadow-sm flex items-center justify-center text-white font-bold text-[10px]">
                    #0B0D0F
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#20292D]">Dark Charcoal</div>
                    <div className="text-[11px] text-slate-500">Sidebar navigasi & header tabel PDF</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 flex items-center gap-3">
                  <div className="w-12 h-10 rounded-lg bg-[#F5F7F8] border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-[10px]">
                    #F5F7F8
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#20292D]">Latar Konten</div>
                    <div className="text-[11px] text-slate-500">Area kerja bersih & minimalis</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Save Button */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="text-xs font-semibold text-[#00A8BF] hover:text-[#008F9F] transition-colors cursor-pointer"
            >
              &larr; Buat Faktur Baru
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#00A8BF] hover:bg-[#0092A6] text-white shadow-sm shadow-[#00A8BF]/25 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
