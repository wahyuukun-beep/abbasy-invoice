import React from 'react';
import { formatIDR, formatDateID } from '../../utils/formatters';

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */
export interface PreviewItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
}

export interface InvoicePreviewData {
  /* meta */
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  paymentTerms: string;

  /* from (business) */
  businessName: string;
  businessOwner: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  businessCity: string;
  businessNpwp: string;
  businessWebsite: string;

  /* to (client) */
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress: string;

  /* service */
  serviceCategory: string;

  /* items */
  items: PreviewItem[];

  /* financials */
  discount: number;
  taxRate: number;

  /* payment */
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;

  /* notes */
  notes: string;

  /* branding */
  logoUrl?: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */
function safeDate(d: string) {
  if (!d) return '—';
  return formatDateID(d);
}

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */
interface InvoicePrintPreviewProps {
  data: InvoicePreviewData;
}

export const InvoicePrintPreview: React.FC<InvoicePrintPreviewProps> = ({ data }) => {
  /* Calculations */
  const subtotal = data.items.reduce((sum, i) => sum + i.quantity * i.rate, 0);
  const discountAmount = Math.min(data.discount, subtotal);
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * (data.taxRate / 100);
  const grandTotal = taxableAmount + taxAmount;

  /* Terbilang – simple IDR words (units only, good for 0-999 B) */
  function terbilang(n: number): string {
    const satuan = [
      '', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan',
      'sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas',
      'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas',
    ];
    if (n === 0) return 'nol';
    if (n < 20) return satuan[n];
    if (n < 100) return `${satuan[Math.floor(n / 10)]} puluh${n % 10 ? ' ' + satuan[n % 10] : ''}`;
    if (n < 200) return `seratus${n % 100 ? ' ' + terbilang(n % 100) : ''}`;
    if (n < 1000) return `${satuan[Math.floor(n / 100)]} ratus${n % 100 ? ' ' + terbilang(n % 100) : ''}`;
    if (n < 2000) return `seribu${n % 1000 ? ' ' + terbilang(n % 1000) : ''}`;
    if (n < 1_000_000) return `${terbilang(Math.floor(n / 1000))} ribu${n % 1000 ? ' ' + terbilang(n % 1000) : ''}`;
    if (n < 1_000_000_000) return `${terbilang(Math.floor(n / 1_000_000))} juta${n % 1_000_000 ? ' ' + terbilang(n % 1_000_000) : ''}`;
    return `${terbilang(Math.floor(n / 1_000_000_000))} miliar${n % 1_000_000_000 ? ' ' + terbilang(n % 1_000_000_000) : ''}`;
  }

  const terbilangStr =
    grandTotal > 0
      ? `Terbilang: ${terbilang(Math.round(grandTotal))} rupiah`
      : 'Terbilang: —';

  return (
    /*
     * The outer wrapper is "invoice-preview-root".
     * When printing, everything outside #invoice-print-area is hidden
     * via print.css. This component IS the printable area.
     */
    <div
      id="invoice-print-area"
      className="invoice-a4 bg-white font-sans text-[#20292D] text-[11px] leading-relaxed"
      style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
    >
      {/* ── HEADER STRIP ─────────────────────────────────────── */}
      <div
        className="invoice-header flex justify-between items-start pb-6 mb-6"
        style={{ borderBottom: '2.5px solid #00A8BF' }}
      >
        {/* Left: Brand */}
        <div>
          {/* Logo if set */}
          {data.logoUrl && (
            <div className="mb-2">
              <img
                src={data.logoUrl}
                alt="Logo Usaha"
                style={{ height: '52px', maxWidth: '160px', objectFit: 'contain', display: 'block' }}
              />
            </div>
          )}
          <div className="flex items-center gap-2 mb-1">
            <div
              className="text-[22px] font-black tracking-tight"
              style={{ color: '#0B0D0F' }}
            >
              ABBASY
            </div>
            <div
              className="text-[11px] font-black px-1.5 py-0.5 rounded"
              style={{ background: '#00A8BF', color: '#fff' }}
            >
              INVOICE
            </div>
          </div>
          <div className="font-bold text-[13px]" style={{ color: '#20292D' }}>
            {data.businessName || 'Nama Usaha Anda'}
          </div>
          <div style={{ color: '#64748B', lineHeight: '1.6' }}>
            {data.businessOwner && <div>{data.businessOwner}</div>}
            {data.businessAddress && <div>{data.businessAddress}</div>}
            {data.businessCity && <div>{data.businessCity}</div>}
            {data.businessEmail && <div>{data.businessEmail}</div>}
            {data.businessPhone && <div>{data.businessPhone}</div>}
            {data.businessNpwp && <div>NPWP: {data.businessNpwp}</div>}
            {data.businessWebsite && <div>{data.businessWebsite}</div>}
          </div>
        </div>

        {/* Right: Invoice meta */}
        <div className="text-right">
          <div
            className="text-[28px] font-black tracking-tight mb-1"
            style={{ color: '#00A8BF' }}
          >
            INVOICE
          </div>
          <table className="ml-auto text-[11px]">
            <tbody>
              <tr>
                <td className="pr-3 font-semibold text-right" style={{ color: '#64748B' }}>
                  No. Faktur:
                </td>
                <td className="font-black" style={{ color: '#0B0D0F' }}>
                  {data.invoiceNumber || '—'}
                </td>
              </tr>
              <tr>
                <td className="pr-3 font-semibold text-right" style={{ color: '#64748B' }}>
                  Tanggal Terbit:
                </td>
                <td className="font-semibold">{safeDate(data.issueDate)}</td>
              </tr>
              <tr>
                <td className="pr-3 font-semibold text-right" style={{ color: '#64748B' }}>
                  Jatuh Tempo:
                </td>
                <td
                  className="font-bold"
                  style={{ color: data.dueDate ? '#0B0D0F' : '#94A3B8' }}
                >
                  {safeDate(data.dueDate)}
                </td>
              </tr>
              <tr>
                <td className="pr-3 font-semibold text-right" style={{ color: '#64748B' }}>
                  Termin:
                </td>
                <td className="font-semibold">{data.paymentTerms || '—'}</td>
              </tr>
            </tbody>
          </table>

          {/* Status stamp */}
          <div
            className="mt-3 inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest"
            style={{ background: '#E6F7F9', color: '#00A8BF', border: '1.5px solid #00A8BF' }}
          >
            Tagihan Resmi / Invoice
          </div>
        </div>
      </div>

      {/* ── BILL TO ──────────────────────────────────────────── */}
      <div className="flex gap-8 mb-6">
        <div className="flex-1">
          <div
            className="text-[9px] font-black uppercase tracking-widest mb-1.5"
            style={{ color: '#00A8BF' }}
          >
            Ditagihkan Kepada (Bill To)
          </div>
          <div className="font-bold text-[13px]" style={{ color: '#0B0D0F' }}>
            {data.clientName || <span style={{ color: '#94A3B8' }}>Nama Klien</span>}
          </div>
          {data.clientCompany && (
            <div className="font-semibold" style={{ color: '#20292D' }}>
              {data.clientCompany}
            </div>
          )}
          {data.clientAddress && (
            <div style={{ color: '#64748B' }}>{data.clientAddress}</div>
          )}
          {data.clientEmail && (
            <div style={{ color: '#64748B' }}>{data.clientEmail}</div>
          )}
          {data.clientPhone && (
            <div style={{ color: '#64748B' }}>{data.clientPhone}</div>
          )}
        </div>

        {data.serviceCategory && (
          <div>
            <div
              className="text-[9px] font-black uppercase tracking-widest mb-1.5"
              style={{ color: '#FF8A3D' }}
            >
              Kategori Layanan
            </div>
            <div
              className="inline-block px-2.5 py-1 rounded-lg font-bold text-[11px]"
              style={{ background: '#FFF3EB', color: '#E7752B', border: '1px solid #FF8A3D44' }}
            >
              {data.serviceCategory}
            </div>
          </div>
        )}
      </div>

      {/* ── ITEMS TABLE ──────────────────────────────────────── */}
      <table className="w-full mb-5" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr
            style={{
              background: '#0B0D0F',
              color: '#fff',
            }}
          >
            <th
              className="text-left font-bold text-[10px] uppercase tracking-wider px-3 py-2.5"
              style={{ borderRadius: '0' }}
            >
              #
            </th>
            <th className="text-left font-bold text-[10px] uppercase tracking-wider px-3 py-2.5">
              Deskripsi Layanan / Item
            </th>
            <th className="text-center font-bold text-[10px] uppercase tracking-wider px-3 py-2.5">
              Qty
            </th>
            <th className="text-center font-bold text-[10px] uppercase tracking-wider px-3 py-2.5">
              Satuan
            </th>
            <th className="text-right font-bold text-[10px] uppercase tracking-wider px-3 py-2.5">
              Harga Satuan
            </th>
            <th className="text-right font-bold text-[10px] uppercase tracking-wider px-3 py-2.5">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, idx) => {
            const lineTotal = item.quantity * item.rate;
            return (
              <tr
                key={item.id}
                style={{
                  background: idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF',
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <td className="px-3 py-2.5 text-center font-semibold" style={{ color: '#94A3B8' }}>
                  {idx + 1}
                </td>
                <td className="px-3 py-2.5 font-medium" style={{ color: '#20292D' }}>
                  {item.description || (
                    <span style={{ color: '#CBD5E1' }}>Deskripsi item...</span>
                  )}
                </td>
                <td className="px-3 py-2.5 text-center" style={{ color: '#475569' }}>
                  {item.quantity}
                </td>
                <td className="px-3 py-2.5 text-center" style={{ color: '#475569' }}>
                  {item.unit || '—'}
                </td>
                <td className="px-3 py-2.5 text-right font-mono" style={{ color: '#475569' }}>
                  {formatIDR(item.rate)}
                </td>
                <td className="px-3 py-2.5 text-right font-bold font-mono" style={{ color: '#0B0D0F' }}>
                  {formatIDR(lineTotal)}
                </td>
              </tr>
            );
          })}
          {/* empty row filler when few items */}
          {data.items.length < 3 &&
            Array.from({ length: 3 - data.items.length }).map((_, i) => (
              <tr key={`empty-${i}`} style={{ background: i % 2 === 1 ? '#F8FAFC' : '#FFFFFF' }}>
                <td className="px-3 py-2" style={{ color: '#E2E8F0' }}>&nbsp;</td>
                <td className="px-3 py-2" colSpan={5} />
              </tr>
            ))}
        </tbody>
      </table>

      {/* ── SUMMARY ──────────────────────────────────────────── */}
      <div className="flex gap-6 justify-between items-start mb-6">
        {/* Left: Payment info + notes */}
        <div className="flex-1" style={{ maxWidth: '55%' }}>
          <div
            className="text-[9px] font-black uppercase tracking-widest mb-1.5"
            style={{ color: '#00A8BF' }}
          >
            Informasi Pembayaran
          </div>
          <div
            className="p-3 rounded-lg"
            style={{ background: '#F0FAFB', border: '1px solid #BAE6ED' }}
          >
            <table>
              <tbody>
                <tr>
                  <td className="pr-3 font-semibold" style={{ color: '#64748B' }}>
                    Bank:
                  </td>
                  <td className="font-bold" style={{ color: '#0B0D0F' }}>
                    {data.bankName || '—'}
                  </td>
                </tr>
                <tr>
                  <td className="pr-3 font-semibold" style={{ color: '#64748B' }}>
                    No. Rekening:
                  </td>
                  <td
                    className="font-black tracking-wider"
                    style={{ color: '#0B0D0F', fontFamily: 'monospace' }}
                  >
                    {data.bankAccountNumber || '—'}
                  </td>
                </tr>
                <tr>
                  <td className="pr-3 font-semibold" style={{ color: '#64748B' }}>
                    Atas Nama:
                  </td>
                  <td className="font-bold" style={{ color: '#0B0D0F' }}>
                    {data.bankAccountHolder || '—'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {data.notes && (
            <div className="mt-3">
              <div
                className="text-[9px] font-black uppercase tracking-widest mb-1"
                style={{ color: '#64748B' }}
              >
                Catatan
              </div>
              <div
                className="text-[10px] italic p-2.5 rounded-lg"
                style={{
                  background: '#FFFBF7',
                  border: '1px solid #FFD5B4',
                  color: '#78350F',
                  lineHeight: '1.6',
                }}
              >
                {data.notes}
              </div>
            </div>
          )}
        </div>

        {/* Right: Calculations */}
        <div style={{ minWidth: '220px' }}>
          <div
            className="text-[9px] font-black uppercase tracking-widest mb-2"
            style={{ color: '#64748B' }}
          >
            Ringkasan Tagihan
          </div>
          <table className="w-full">
            <tbody>
              <tr>
                <td className="py-1 font-semibold" style={{ color: '#64748B' }}>
                  Subtotal:
                </td>
                <td
                  className="py-1 text-right font-semibold font-mono"
                  style={{ color: '#0B0D0F' }}
                >
                  {formatIDR(subtotal)}
                </td>
              </tr>
              {discountAmount > 0 && (
                <tr>
                  <td className="py-1 font-semibold" style={{ color: '#059669' }}>
                    Diskon:
                  </td>
                  <td
                    className="py-1 text-right font-semibold font-mono"
                    style={{ color: '#059669' }}
                  >
                    -{formatIDR(discountAmount)}
                  </td>
                </tr>
              )}
              {data.taxRate > 0 && (
                <tr>
                  <td className="py-1 font-semibold" style={{ color: '#64748B' }}>
                    PPN ({data.taxRate}%):
                  </td>
                  <td
                    className="py-1 text-right font-semibold font-mono"
                    style={{ color: '#0B0D0F' }}
                  >
                    {formatIDR(taxAmount)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {/* Grand Total Box */}
          <div
            className="mt-2 p-3 rounded-xl"
            style={{ background: '#0B0D0F' }}
          >
            <div className="text-[9px] font-bold uppercase tracking-widest mb-0.5" style={{ color: '#94A3B8' }}>
              Total Tagihan (IDR)
            </div>
            <div
              className="text-[20px] font-black tracking-tight"
              style={{ color: '#00A8BF', fontFamily: 'monospace' }}
            >
              {formatIDR(grandTotal)}
            </div>
          </div>
        </div>
      </div>

      {/* ── TERBILANG ────────────────────────────────────────── */}
      {grandTotal > 0 && (
        <div
          className="text-[10px] font-semibold italic mb-5 px-3 py-2 rounded-lg"
          style={{
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            color: '#475569',
          }}
        >
          <span
            className="not-italic font-black text-[9px] uppercase tracking-widest mr-2"
            style={{ color: '#94A3B8' }}
          >
            Terbilang:
          </span>
          {terbilang(Math.round(grandTotal))} rupiah
        </div>
      )}

      {/* ── FOOTER ───────────────────────────────────────────── */}
      <div
        className="pt-4 flex justify-between items-end"
        style={{ borderTop: '1px solid #E2E8F0' }}
      >
        {/* Signature block */}
        <div>
          <div className="text-[9px] font-semibold mb-8" style={{ color: '#94A3B8' }}>
            Hormat kami,
          </div>
          <div
            className="font-bold text-[11px]"
            style={{ borderTop: '1.5px solid #0B0D0F', paddingTop: '4px', minWidth: '160px' }}
          >
            {data.businessOwner || data.businessName || 'Penerbit Faktur'}
          </div>
          <div className="text-[10px]" style={{ color: '#64748B' }}>
            {data.businessName}
          </div>
        </div>

        {/* Footer stamp / branding */}
        <div className="text-right">
          <div className="text-[9px]" style={{ color: '#94A3B8' }}>
            Dokumen ini diterbitkan secara digital oleh
          </div>
          <div className="font-black text-[11px]" style={{ color: '#00A8BF' }}>
            ABBASY INVOICE
          </div>
          <div className="text-[9px]" style={{ color: '#94A3B8' }}>
            Faktur Profesional untuk Freelancer & Agensi Indonesia
          </div>
        </div>
      </div>
    </div>
  );
};
