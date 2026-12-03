import React, { useState, useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Invoice, PageRoute } from '../types';
import { formatIDR } from '../utils/formatters';
import { generateInvoiceNumber, todayISO, addDaysISO } from '../utils/invoiceNumber';
import { AppSettings } from '../hooks/useAppStore';
import {
  InvoicePrintPreview,
  InvoicePreviewData,
  PreviewItem,
} from '../components/invoice/InvoicePrintPreview';
import {
  Plus,
  Trash2,
  Save,
  Send,
  Download,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  X,
  Printer,
  Info,
  Pencil,
} from 'lucide-react';

/* ─── Types ─────────────────────────────────────────────── */
interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
}

interface ValidationErrors {
  clientName?: string;
  issueDate?: string;
  dueDate?: string;
  items?: string;
  bankName?: string;
}

interface CreateInvoicePageProps {
  onNavigate: (route: PageRoute) => void;
  onSave: (invoice: Invoice) => void;
  editInvoice?: Invoice | null;
  settings: AppSettings;
  allInvoiceNumbers: string[];
}

/* ─── Constants ─────────────────────────────────────────── */
const BANK_PRESETS = [
  { key: 'BCA', label: 'Bank Central Asia (BCA)' },
  { key: 'Mandiri', label: 'Bank Mandiri' },
  { key: 'BRI', label: 'Bank Rakyat Indonesia (BRI)' },
  { key: 'BNI', label: 'Bank Negara Indonesia (BNI)' },
  { key: 'BSI', label: 'Bank Syariah Indonesia (BSI)' },
  { key: 'other', label: 'Bank Lain' },
];

const SERVICE_CATEGORIES = [
  'UI/UX Design',
  'Web Development (Frontend)',
  'Web Development (Fullstack)',
  'Mobile App Development',
  'Brand Identity & Logo',
  'Graphic Design',
  'Motion Graphics & Video',
  'Copywriting & Content',
  'Social Media Management',
  'Photography',
  'Videography & Editing',
  'Konsultasi IT',
  'Digital Marketing & SEO',
  'Lainnya',
];

const UNIT_SUGGESTIONS = ['Paket', 'Jam', 'Hari', 'Halaman', 'Item', 'Revisi', 'Bulan', 'Video', 'Desain', 'Artikel'];

const PAYMENT_TERM_OPTIONS = [
  { label: 'Lunas saat invoice terbit (Due on Receipt)', days: 0 },
  { label: 'Net 7 hari', days: 7 },
  { label: 'Net 14 hari (Standar)', days: 14 },
  { label: 'Net 30 hari', days: 30 },
];

/* ─── Helpers ───────────────────────────────────────────── */
function parseDueDays(paymentTerms: string): number {
  if (!paymentTerms || paymentTerms.toLowerCase().includes('terbit') || paymentTerms.toLowerCase().includes('receipt')) return 0;
  const match = paymentTerms.match(/\d+/);
  return match ? parseInt(match[0], 10) : 14;
}

function detectBankKey(bankName: string): string {
  const lower = bankName.toLowerCase();
  if (lower.includes('bca') || lower.includes('central asia')) return 'BCA';
  if (lower.includes('mandiri')) return 'Mandiri';
  if (lower.includes('bri') || lower.includes('rakyat')) return 'BRI';
  if (lower.includes('bni') || lower.includes('negara')) return 'BNI';
  if (lower.includes('bsi') || lower.includes('syariah')) return 'BSI';
  return 'other';
}

/* ─── Print portal ──────────────────────────────────────── */
function PrintPortal({ children }: { children: React.ReactNode }) {
  const elRef = useRef<HTMLDivElement | null>(null);
  if (!elRef.current) {
    elRef.current = document.createElement('div');
    elRef.current.id = 'invoice-print-portal';
  }
  useEffect(() => {
    const node = elRef.current!;
    document.body.appendChild(node);
    return () => {
      if (document.body.contains(node)) {
        document.body.removeChild(node);
      }
    };
  }, []);
  return createPortal(children, elRef.current);
}

/* ─── Component ─────────────────────────────────────────── */
export const CreateInvoicePage: React.FC<CreateInvoicePageProps> = ({
  onNavigate,
  onSave,
  editInvoice,
  settings,
  allInvoiceNumbers,
}) => {
  const isEditing = !!editInvoice;

  /* ── Invoice meta ── */
  const [invoiceNumber] = useState(() =>
    editInvoice?.invoiceNumber ?? generateInvoiceNumber(allInvoiceNumbers)
  );
  const [issueDate, setIssueDate] = useState(editInvoice?.issueDate ?? todayISO());
  const initDueDays = editInvoice ? parseDueDays(editInvoice.paymentTerms) : settings.defaultDueDays;
  const [paymentTermsDays, setPaymentTermsDays] = useState(initDueDays);
  const [dueDate, setDueDate] = useState(
    editInvoice?.dueDate ?? addDaysISO(initDueDays, todayISO())
  );

  /* ── Business info (pre-filled from settings) ── */
  const [bizName, setBizName] = useState(settings.businessName);
  const [bizOwner, setBizOwner] = useState(settings.ownerName);
  const [bizEmail, setBizEmail] = useState(settings.email);
  const [bizPhone, setBizPhone] = useState(settings.phone);
  const [bizAddress, setBizAddress] = useState(settings.address);
  const [bizCity, setBizCity] = useState(settings.city);
  const [bizNpwp, setBizNpwp] = useState(settings.npwp);
  const [bizWebsite, setBizWebsite] = useState(settings.website);
  const [showBizSection, setShowBizSection] = useState(false);

  /* ── Client info ── */
  const [clientName, setClientName] = useState(editInvoice?.clientName ?? '');
  const [clientCompany, setClientCompany] = useState(editInvoice?.clientCompany ?? '');
  const [clientEmail, setClientEmail] = useState(editInvoice?.clientEmail ?? '');
  const [clientPhone, setClientPhone] = useState(editInvoice?.clientPhone ?? '');
  const [clientAddress, setClientAddress] = useState(editInvoice?.clientAddress ?? '');
  const [serviceCategory, setServiceCategory] = useState(editInvoice?.serviceCategory ?? '');

  /* ── Line items ── */
  const newItem = (): LineItem => ({
    id: crypto.randomUUID(),
    description: '',
    quantity: 1,
    unit: 'Paket',
    rate: 0,
  });
  const [items, setItems] = useState<LineItem[]>(() => {
    if (editInvoice?.items?.length) {
      return editInvoice.items.map((i) => ({ ...i }));
    }
    return [newItem()];
  });

  /* ── Financials ── */
  const initTaxRate = editInvoice?.taxRate ?? settings.defaultTaxRate;
  const isStandardRate = [0, 11, 12].includes(initTaxRate);
  const [discountType, setDiscountType] = useState<'nominal' | 'persen'>('nominal');
  const [discountValue, setDiscountValue] = useState(editInvoice?.discount ?? 0);
  const [taxRate, setTaxRate] = useState(isStandardRate ? initTaxRate : 11);
  const [customTax, setCustomTax] = useState(!isStandardRate);
  const [customTaxValue, setCustomTaxValue] = useState(initTaxRate);

  /* ── Payment ── */
  const initBankName = editInvoice?.bankAccount.bankName ?? settings.primaryBankName;
  const [bankKey, setBankKey] = useState(detectBankKey(initBankName));
  const [bankName, setBankName] = useState(initBankName);
  const [bankAccount, setBankAccount] = useState(editInvoice?.bankAccount.accountNumber ?? settings.primaryBankAccount);
  const [bankHolder, setBankHolder] = useState(editInvoice?.bankAccount.accountHolder ?? settings.primaryBankHolder);

  /* ── Notes ── */
  const [notes, setNotes] = useState(
    editInvoice?.notes ?? 'Mohon cantumkan nomor faktur pada berita transfer. Terima kasih atas kepercayaan Anda.'
  );

  /* ── UI ── */
  const [showPreview, setShowPreview] = useState(true);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [savedStatus, setSavedStatus] = useState<'draft' | 'published' | null>(null);

  /* ─── Calculations ─── */
  const subtotal = items.reduce((s, i) => s + i.quantity * i.rate, 0);
  const discountAmount =
    discountType === 'persen'
      ? Math.round((subtotal * discountValue) / 100)
      : Math.min(discountValue, subtotal);
  const effectiveTax = customTax ? customTaxValue : taxRate;
  const taxableBase = subtotal - discountAmount;
  const taxAmount = Math.round(taxableBase * (effectiveTax / 100));
  const grandTotal = taxableBase + taxAmount;

  /* ─── Validation ─── */
  const validate = useCallback((): ValidationErrors => {
    const e: ValidationErrors = {};
    if (!clientName.trim()) e.clientName = 'Nama klien wajib diisi.';
    if (!issueDate) e.issueDate = 'Tanggal terbit wajib dipilih.';
    if (!dueDate) e.dueDate = 'Tanggal jatuh tempo wajib dipilih.';
    else if (issueDate && dueDate < issueDate)
      e.dueDate = 'Jatuh tempo tidak boleh lebih awal dari tanggal terbit.';
    if (items.some((i) => !i.description.trim()))
      e.items = 'Setiap baris item harus memiliki deskripsi layanan.';
    else if (items.every((i) => i.rate <= 0))
      e.items = 'Minimal satu item harus memiliki harga satuan lebih dari Rp 0.';
    if (!bankName.trim()) e.bankName = 'Informasi bank tujuan wajib diisi.';
    return e;
  }, [clientName, issueDate, dueDate, items, bankName]);

  useEffect(() => {
    if (submitted) setErrors(validate());
  }, [submitted, validate]);

  /* ─── Build Invoice object ─── */
  const buildInvoice = (isDraft: boolean): Invoice => ({
    id: editInvoice?.id ?? crypto.randomUUID(),
    invoiceNumber,
    clientName: clientName.trim(),
    clientEmail: clientEmail.trim(),
    clientCompany: clientCompany.trim(),
    clientAddress: clientAddress.trim(),
    clientPhone: clientPhone.trim(),
    serviceCategory: serviceCategory.trim(),
    issueDate,
    dueDate,
    status: isDraft ? 'draft' : (editInvoice?.status === 'paid' ? 'paid' : 'pending'),
    items: items.map((i) => ({
      id: i.id,
      description: i.description,
      quantity: i.quantity,
      unit: i.unit,
      rate: i.rate,
      amount: i.quantity * i.rate,
    })),
    subtotal,
    taxRate: effectiveTax,
    taxAmount,
    discount: discountAmount,
    total: grandTotal,
    currency: 'IDR',
    notes: notes.trim(),
    paymentTerms:
      PAYMENT_TERM_OPTIONS.find((o) => o.days === paymentTermsDays)?.label ??
      `Net ${paymentTermsDays} hari`,
    bankAccount: {
      bankName,
      accountNumber: bankAccount,
      accountHolder: bankHolder,
    },
  });

  /* ─── Submit ─── */
  const handleSubmit = (isDraft: boolean) => {
    setSubmitted(true);
    const errs = validate();
    if (!isDraft && Object.keys(errs).length > 0) {
      setErrors(errs);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const inv = buildInvoice(isDraft);
    onSave(inv);
    setSavedStatus(isDraft ? 'draft' : 'published');
    setShowSuccess(true);
  };

  /* ─── Date helpers ─── */
  const handlePaymentTermChange = (days: number) => {
    setPaymentTermsDays(days);
    setDueDate(addDaysISO(days, issueDate));
  };
  const handleIssueDateChange = (val: string) => {
    setIssueDate(val);
    setDueDate(addDaysISO(paymentTermsDays, val));
  };

  /* ─── Line item helpers ─── */
  const addItem = () => setItems((p) => [...p, newItem()]);
  const removeItem = (id: string) => { if (items.length > 1) setItems((p) => p.filter((i) => i.id !== id)); };
  const updateItem = (id: string, field: keyof LineItem, value: string | number) =>
    setItems((p) => p.map((i) => (i.id === id ? { ...i, [field]: value } : i)));

  /* ─── Bank preset ─── */
  const handleBankPreset = (key: string) => {
    setBankKey(key);
    if (key === 'BCA') { setBankName(settings.primaryBankName); setBankAccount(settings.primaryBankAccount); setBankHolder(settings.primaryBankHolder); }
    else if (key === 'Mandiri') { setBankName(settings.secondaryBankName); setBankAccount(settings.secondaryBankAccount); setBankHolder(settings.secondaryBankHolder); }
    else { const preset = BANK_PRESETS.find((b) => b.key === key); if (preset) setBankName(preset.label); }
  };

  /* ─── Preview data ─── */
  const previewData: InvoicePreviewData = {
    invoiceNumber, issueDate, dueDate,
    paymentTerms: PAYMENT_TERM_OPTIONS.find((o) => o.days === paymentTermsDays)?.label ?? `Net ${paymentTermsDays} hari`,
    businessName: bizName, businessOwner: bizOwner, businessEmail: bizEmail, businessPhone: bizPhone,
    businessAddress: bizAddress, businessCity: bizCity, businessNpwp: bizNpwp, businessWebsite: bizWebsite,
    clientName, clientCompany, clientEmail, clientPhone, clientAddress,
    serviceCategory,
    items: items as PreviewItem[],
    discount: discountAmount, taxRate: effectiveTax,
    bankName, bankAccountNumber: bankAccount, bankAccountHolder: bankHolder,
    notes,
    logoUrl: settings.logoUrl || undefined,
  };

  /* ─── Styling helpers ─── */
  const inputCls = (err?: string) =>
    `w-full px-3 py-2 text-xs text-slate-800 bg-white border rounded-xl focus:outline-none focus:ring-2 transition-colors ${
      err ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-100'
           : 'border-slate-200 focus:border-[#00A8BF] focus:ring-[#00A8BF]/10'
    }`;

  const sectionHeader = (id: string) => (
    <div className="mb-3.5">
      <span className="text-xs font-bold uppercase tracking-wider text-[#00A8BF]">{id}</span>
    </div>
  );

  /* ═══════════════════════════════════════════════════════
      RENDER
     ═══════════════════════════════════════════════════════ */
  return (
    <>
      <PrintPortal>
        <InvoicePrintPreview data={previewData} />
      </PrintPortal>

      <div className="space-y-5">
        {/* ── Toolbar ── */}
        <div className="bg-white rounded-2xl px-5 py-3.5 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {isEditing && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                <Pencil className="w-3 h-3" />
                Edit
              </span>
            )}
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#00A8BF]/10 text-[#008FA6]">
              {invoiceNumber}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setShowPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors">
              {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPreview ? 'Sembunyikan' : 'Tampilkan Pratinjau'}
            </button>
            <button onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-[#0B0D0F] text-white transition-colors">
              <Download className="w-3.5 h-3.5" />
              Unduh PDF
            </button>
            <button onClick={() => handleSubmit(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors">
              <Save className="w-3.5 h-3.5" />
              Simpan Draf
            </button>
            <button onClick={() => handleSubmit(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#00A8BF] hover:bg-[#008FA6] text-white shadow-sm shadow-[#00A8BF]/30 transition-all">
              <Send className="w-3.5 h-3.5" />
              {isEditing ? 'Simpan Perubahan' : 'Terbitkan Faktur'}
            </button>
          </div>
        </div>

        {/* ── Validation error banner ── */}
        {submitted && Object.keys(errors).length > 0 && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-bold text-rose-700">Perbaiki isian berikut:</p>
              <ul className="mt-1 space-y-0.5 list-disc list-inside">
                {Object.values(errors).map((msg, i) => <li key={i} className="text-xs text-rose-600">{msg}</li>)}
              </ul>
            </div>
          </div>
        )}

        {/* ── Two-column layout ── */}
        <div className={`flex gap-5 items-start ${showPreview ? 'flex-col xl:flex-row' : ''}`}>

          {/* ════ FORM ════ */}
          <div className={`space-y-5 ${showPreview ? 'w-full xl:w-[520px] shrink-0' : 'w-full'}`}>

            {/* 1. Invoice Meta */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
              {sectionHeader('Informasi Faktur')}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">No. Faktur</label>
                  <input readOnly value={invoiceNumber}
                    className="w-full px-3 py-2 text-xs font-black text-[#00A8BF] bg-[#00A8BF]/5 border border-[#00A8BF]/20 rounded-xl cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Tanggal Terbit <span className="text-rose-500">*</span>
                  </label>
                  <input type="date" value={issueDate} onChange={(e) => handleIssueDateChange(e.target.value)}
                    className={inputCls(errors.issueDate)} />
                  {errors.issueDate && <p className="text-[10px] text-rose-500 mt-0.5">{errors.issueDate}</p>}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Jatuh Tempo <span className="text-rose-500">*</span>
                  </label>
                  <input type="date" value={dueDate} min={issueDate} onChange={(e) => setDueDate(e.target.value)}
                    className={inputCls(errors.dueDate)} />
                  {errors.dueDate && <p className="text-[10px] text-rose-500 mt-0.5">{errors.dueDate}</p>}
                </div>
              </div>
              <div className="mt-3">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Termin Pembayaran</label>
                <div className="flex flex-wrap gap-2">
                  {PAYMENT_TERM_OPTIONS.map((opt) => (
                    <button key={opt.days} type="button" onClick={() => handlePaymentTermChange(opt.days)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all ${
                        paymentTermsDays === opt.days ? 'bg-[#00A8BF] text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}>
                      {opt.days === 0 ? 'Langsung Lunas' : `Net ${opt.days}h`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Business Info */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <button type="button" onClick={() => setShowBizSection((v) => !v)}
                className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-700">Informasi Bisnis Anda</span>
                  <span className="text-[10px] font-semibold text-slate-400">Business Info</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-[#00A8BF]">{bizName}</span>
                  {showBizSection ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </button>
              {showBizSection && (
                <div className="px-5 pb-5 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100">
                  <div className="sm:col-span-2 mt-4">
                    <div className="flex items-center gap-1.5 p-2.5 rounded-lg bg-blue-50 border border-blue-200/70 text-[11px] text-blue-700 mb-3">
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      <span>Ubah permanen di menu <strong>Pengaturan</strong>.</span>
                    </div>
                  </div>
                  {[
                    { label: 'Nama Usaha', value: bizName, set: setBizName },
                    { label: 'Pemilik / Penanggung Jawab', value: bizOwner, set: setBizOwner },
                    { label: 'Email', value: bizEmail, set: setBizEmail },
                    { label: 'Telepon / WhatsApp', value: bizPhone, set: setBizPhone },
                    { label: 'NPWP', value: bizNpwp, set: setBizNpwp },
                    { label: 'Website', value: bizWebsite, set: setBizWebsite },
                  ].map(({ label, value, set }) => (
                    <div key={label}>
                      <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
                      <input type="text" value={value} onChange={(e) => set(e.target.value)} className={inputCls()} />
                    </div>
                  ))}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Alamat</label>
                    <input type="text" value={bizAddress} onChange={(e) => setBizAddress(e.target.value)} className={inputCls()} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Kota & Provinsi</label>
                    <input type="text" value={bizCity} onChange={(e) => setBizCity(e.target.value)} className={inputCls()} />
                  </div>
                </div>
              )}
            </div>

            {/* 3. Client Info */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
              {sectionHeader('Informasi Klien')}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nama Klien <span className="text-rose-500">*</span>
                  </label>
                  <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)}
                    placeholder="cth. Bpk. Hendra Wijaya" className={inputCls(errors.clientName)} />
                  {errors.clientName && <p className="text-[10px] text-rose-500 mt-0.5">{errors.clientName}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Nama Perusahaan</label>
                  <input type="text" value={clientCompany} onChange={(e) => setClientCompany(e.target.value)}
                    placeholder="PT / CV / Studio..." className={inputCls()} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Email Penagihan</label>
                  <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="finance@klien.co.id" className={inputCls()} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">No. WhatsApp / Telepon</label>
                  <input type="tel" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="+62 812-3456-7890" className={inputCls()} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Alamat Klien</label>
                  <input type="text" value={clientAddress} onChange={(e) => setClientAddress(e.target.value)}
                    placeholder="Jl. Contoh No. 1, Jakarta Selatan" className={inputCls()} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Kategori Layanan</label>
                  <select value={serviceCategory} onChange={(e) => setServiceCategory(e.target.value)} className={inputCls()}>
                    <option value="">— Pilih Kategori —</option>
                    {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* 4. Line Items */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
              <div className="flex items-baseline justify-between mb-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-[#00A8BF]">Rincian Item & Layanan</span>
                  <span className="text-[10px] font-semibold text-slate-400">Line Items</span>
                </div>
                <button type="button" onClick={addItem}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold text-[#00A8BF] bg-[#00A8BF]/10 hover:bg-[#00A8BF]/20 transition-colors">
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  Tambah Baris
                </button>
              </div>
              {errors.items && (
                <p className="text-[11px] text-rose-500 mb-3 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />{errors.items}
                </p>
              )}
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div key={item.id}
                    className={`rounded-xl border p-3 space-y-2.5 transition-colors ${
                      errors.items ? 'border-rose-200 bg-rose-50/30' : 'border-slate-200 bg-slate-50/40'
                    }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500">Item #{idx + 1}</span>
                      <button type="button" onClick={() => removeItem(item.id)} disabled={items.length <= 1}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 disabled:opacity-25 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">Deskripsi Pekerjaan / Layanan</label>
                      <input type="text" value={item.description}
                        onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                        placeholder="cth. Desain UI/UX Dashboard (Revisi 2x included)"
                        className="w-full px-3 py-2 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:border-[#00A8BF] focus:outline-none" />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Qty</label>
                        <input type="number" min="0.01" step="0.5" value={item.quantity}
                          onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 1)}
                          className="w-full px-2.5 py-2 text-xs text-center font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl focus:border-[#00A8BF] focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Satuan</label>
                        <input type="text" list={`unit-${item.id}`} value={item.unit}
                          onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                          className="w-full px-2.5 py-2 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:border-[#00A8BF] focus:outline-none" />
                        <datalist id={`unit-${item.id}`}>
                          {UNIT_SUGGESTIONS.map((u) => <option key={u} value={u} />)}
                        </datalist>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Harga Satuan (Rp)</label>
                        <input type="number" min="0" step="50000" value={item.rate}
                          onChange={(e) => updateItem(item.id, 'rate', parseInt(e.target.value) || 0)}
                          className="w-full px-2.5 py-2 text-xs text-right font-mono text-slate-800 bg-white border border-slate-200 rounded-xl focus:border-[#00A8BF] focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Subtotal</label>
                        <div className="px-2.5 py-2 text-xs text-right font-black font-mono text-[#00A8BF] bg-[#00A8BF]/5 border border-[#00A8BF]/15 rounded-xl">
                          {formatIDR(item.quantity * item.rate)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between items-center px-1">
                <span className="text-[11px] font-semibold text-slate-500">Total {items.length} item:</span>
                <span className="text-sm font-black text-slate-800">{formatIDR(subtotal)}</span>
              </div>
            </div>

            {/* 5. Discount & Tax */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
              {sectionHeader('Diskon & Pajak')}
              <div className="space-y-4">
                {/* Discount */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-2">Potongan / Diskon</label>
                  <div className="flex gap-2">
                    <div className="flex rounded-xl overflow-hidden border border-slate-200">
                      {(['nominal', 'persen'] as const).map((t) => (
                        <button key={t} type="button" onClick={() => setDiscountType(t)}
                          className={`px-3 py-2 text-xs font-bold transition-colors ${discountType === t ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
                          {t === 'nominal' ? 'Rp Nominal' : '% Persen'}
                        </button>
                      ))}
                    </div>
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                        {discountType === 'nominal' ? 'Rp' : '%'}
                      </span>
                      <input type="number" min="0" max={discountType === 'persen' ? 100 : subtotal}
                        step={discountType === 'nominal' ? 50000 : 1} value={discountValue}
                        onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                        className="w-full pl-9 pr-3 py-2 text-xs text-right font-mono text-slate-800 bg-white border border-slate-200 rounded-xl focus:border-[#00A8BF] focus:outline-none" />
                    </div>
                    {discountAmount > 0 && (
                      <div className="px-3 py-2 text-xs font-black text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl whitespace-nowrap">
                        -{formatIDR(discountAmount)}
                      </div>
                    )}
                  </div>
                </div>
                {/* Tax */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-2">PPN (Pajak Pertambahan Nilai)</label>
                  <div className="flex flex-wrap gap-2 items-center">
                    {[0, 11, 12].map((rate) => (
                      <button key={rate} type="button" onClick={() => { setTaxRate(rate); setCustomTax(false); }}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${!customTax && taxRate === rate ? 'bg-[#00A8BF] text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                        {rate === 0 ? 'Bebas PPN' : `${rate}%`}
                      </button>
                    ))}
                    <button type="button" onClick={() => setCustomTax(!customTax)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${customTax ? 'bg-[#FF8A3D] text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                      Kustom %
                    </button>
                    {customTax && (
                      <div className="relative w-24">
                        <input type="number" min="0" max="100" step="0.5" value={customTaxValue}
                          onChange={(e) => setCustomTaxValue(parseFloat(e.target.value) || 0)}
                          className="w-full pr-6 pl-3 py-2 text-xs font-mono text-slate-800 bg-white border border-[#FF8A3D] rounded-xl focus:outline-none" />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#FF8A3D]">%</span>
                      </div>
                    )}
                  </div>
                </div>
                {/* Summary */}
                <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span><span className="font-semibold font-mono">{formatIDR(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Diskon ({discountType === 'persen' ? `${discountValue}%` : 'nominal'}):</span>
                      <span className="font-semibold font-mono">-{formatIDR(discountAmount)}</span>
                    </div>
                  )}
                  {effectiveTax > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>PPN {effectiveTax}%:</span><span className="font-semibold font-mono">{formatIDR(taxAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-2 border-t border-slate-200">
                    <span className="font-bold text-sm text-[#20292D]">Total Tagihan:</span>
                    <span className="text-xl font-black text-[#00A8BF] font-mono tracking-tight">{formatIDR(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 6. Payment Info */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
              {sectionHeader('Informasi Pembayaran')}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Pilih Bank Tujuan <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {BANK_PRESETS.map((b) => (
                      <button key={b.key} type="button" onClick={() => handleBankPreset(b.key)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all ${bankKey === b.key ? 'bg-[#00A8BF] text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                        {b.key === 'other' ? 'Bank Lain' : b.key}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Nama Bank</label>
                    <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)}
                      className={inputCls(errors.bankName)} />
                    {errors.bankName && <p className="text-[10px] text-rose-500 mt-0.5">{errors.bankName}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Nomor Rekening</label>
                    <input type="text" value={bankAccount} onChange={(e) => setBankAccount(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono text-slate-800 bg-white border border-slate-200 rounded-xl focus:border-[#00A8BF] focus:outline-none" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Nama Pemilik Rekening</label>
                    <input type="text" value={bankHolder} onChange={(e) => setBankHolder(e.target.value)}
                      className="w-full px-3 py-2 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:border-[#00A8BF] focus:outline-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* 7. Notes */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
              {sectionHeader('Catatan Tambahan')}
              <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="cth. Mohon cantumkan nomor faktur pada berita transfer..."
                className="w-full px-3 py-2.5 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:border-[#00A8BF] focus:outline-none resize-none leading-relaxed" />
              <p className="text-[10px] text-slate-400 mt-1">Catatan ini dicetak di bagian bawah faktur dan terlihat oleh klien.</p>
            </div>

            {/* Bottom action bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <button type="button" onClick={() => onNavigate('history')}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1.5">
                <X className="w-3.5 h-3.5" />Batalkan
              </button>
              <div className="flex gap-2">
                <button type="button" onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-[#0B0D0F] text-white transition-colors">
                  <Printer className="w-3.5 h-3.5" />Cetak / PDF
                </button>
                <button type="button" onClick={() => handleSubmit(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors">
                  <Save className="w-3.5 h-3.5" />Simpan Draf
                </button>
                <button type="button" onClick={() => handleSubmit(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#00A8BF] hover:bg-[#008FA6] text-white shadow-sm shadow-[#00A8BF]/30 transition-all">
                  <Send className="w-3.5 h-3.5" />{isEditing ? 'Simpan Perubahan' : 'Terbitkan'}
                </button>
              </div>
            </div>
          </div>

          {/* ════ A4 LIVE PREVIEW ════ */}
          {showPreview && (
            <div className="flex-1 min-w-0">
              <div className="sticky top-20">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold text-slate-600">Pratinjau A4 — Live</span>
                  </div>
                  <button type="button" onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white bg-slate-800 hover:bg-[#0B0D0F] transition-colors">
                    <Download className="w-3 h-3" />Unduh PDF
                  </button>
                </div>
                <div className="overflow-x-auto pb-4">
                  <div className="origin-top-left rounded-xl overflow-hidden shadow-2xl shadow-slate-300/60 border border-slate-300/50"
                    style={{ width: '210mm', minWidth: '210mm', transform: 'scale(0.72)', transformOrigin: 'top left', marginBottom: 'calc((0.72 - 1) * 280mm)' }}>
                    <InvoicePrintPreview data={previewData} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Success modal ── */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#20292D]">
                {savedStatus === 'draft' ? 'Draf Tersimpan!' : isEditing ? 'Faktur Diperbarui!' : 'Faktur Berhasil Dibuat!'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Faktur <strong className="text-slate-800">{invoiceNumber}</strong> untuk{' '}
                <strong className="text-slate-800">{clientName || 'klien'}</strong> senilai{' '}
                <strong className="text-[#00A8BF]">{formatIDR(grandTotal)}</strong> telah disimpan.
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl text-xs text-left space-y-1 border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-400">Total:</span>
                <span className="font-black text-[#00A8BF]">{formatIDR(grandTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Jatuh Tempo:</span>
                <span className="font-semibold text-slate-800">{dueDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className={`font-semibold ${savedStatus === 'draft' ? 'text-slate-600' : 'text-emerald-600'}`}>
                  {savedStatus === 'draft' ? 'Draf' : 'Aktif / Pending'}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => window.print()}
                className="flex-1 py-2.5 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-[#0B0D0F] text-white transition-colors inline-flex items-center justify-center gap-1.5">
                <Printer className="w-3.5 h-3.5" />Unduh PDF
              </button>
              <button onClick={() => { setShowSuccess(false); onNavigate('history'); }}
                className="flex-1 py-2.5 text-xs font-semibold rounded-xl bg-[#00A8BF] hover:bg-[#008FA6] text-white transition-colors">
                Lihat Riwayat
              </button>
            </div>
            <button onClick={() => setShowSuccess(false)} className="text-xs text-slate-400 hover:text-slate-600 transition-colors">
              Kembali ke formulir
            </button>
          </div>
        </div>
      )}
    </>
  );
};
