import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Invoice } from '../../types';
import { AppSettings, DEFAULT_SETTINGS, getEffectiveStatus } from '../../hooks/useAppStore';
import { InvoiceStatusBadge } from './InvoiceStatusBadge';
import { InvoicePrintPreview, InvoicePreviewData } from './InvoicePrintPreview';
import { formatIDR, formatDateID } from '../../utils/formatters';
import { X, Printer, Download, Building2 } from 'lucide-react';

interface InvoiceDetailModalProps {
  invoice: Invoice | null;
  settings?: AppSettings;
  onClose: () => void;
}

function ModalPrintPortal({ children }: { children: React.ReactNode }) {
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

export const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  invoice,
  settings,
  onClose,
}) => {
  if (!invoice) return null;

  const s = settings ?? DEFAULT_SETTINGS;
  const effectiveStatus = getEffectiveStatus(invoice);

  const previewData: InvoicePreviewData = {
    invoiceNumber: invoice.invoiceNumber,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    paymentTerms: invoice.paymentTerms,
    businessName: s.businessName,
    businessOwner: s.ownerName,
    businessEmail: s.email,
    businessPhone: s.phone,
    businessAddress: s.address,
    businessCity: s.city,
    businessNpwp: s.npwp,
    businessWebsite: s.website,
    clientName: invoice.clientName,
    clientCompany: invoice.clientCompany ?? '',
    clientEmail: invoice.clientEmail,
    clientPhone: invoice.clientPhone ?? '',
    clientAddress: invoice.clientAddress ?? '',
    serviceCategory: invoice.serviceCategory,
    items: invoice.items.map((item) => ({
      id: item.id,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      rate: item.rate,
    })),
    discount: invoice.discount,
    taxRate: invoice.taxRate,
    bankName: invoice.bankAccount.bankName,
    bankAccountNumber: invoice.bankAccount.accountNumber,
    bankAccountHolder: invoice.bankAccount.accountHolder,
    notes: invoice.notes ?? '',
    logoUrl: s.logoUrl || undefined,
  };

  return (
    <>
      <ModalPrintPortal>
        <InvoicePrintPreview data={previewData} />
      </ModalPrintPortal>

      <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header Bar */}
          <div className="p-4 sm:p-6 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#00A8BF] flex items-center justify-center font-bold text-sm">
                AI
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm sm:text-base">
                    Pratinjau Faktur: {invoice.invoiceNumber}
                  </span>
                  <InvoiceStatusBadge status={effectiveStatus} size="sm" />
                </div>
                <p className="text-xs text-slate-400">
                  Klien: {invoice.clientName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00A8BF] hover:bg-[#0092A6] text-white text-xs font-semibold transition-colors cursor-pointer"
                title="Unduh PDF / Cetak A4"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Unduh PDF</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Invoice Paper Document */}
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-xs text-slate-600 bg-[#FAFAFA]">
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-xs space-y-6">
              {/* Top row: Brand & Invoice Meta */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-slate-200">
                <div>
                  {s.logoUrl && (
                    <img
                      src={s.logoUrl}
                      alt="Logo Bisnis"
                      className="h-12 max-w-[160px] object-contain mb-2"
                    />
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-extrabold text-[#0B0D0F] tracking-tight">
                      ABBASY INVOICE
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#00A8BF]/15 text-[#00A8BF]">
                      OFFICIAL
                    </span>
                  </div>
                  <div className="mt-1 text-slate-500 text-xs">
                    <div className="font-semibold text-slate-800">{s.businessName}</div>
                    <div>{s.address}{s.city ? `, ${s.city}` : ''}</div>
                    {s.npwp && <div>NPWP: {s.npwp}</div>}
                    <div>Email: {s.email}</div>
                  </div>
                </div>

                <div className="sm:text-right space-y-1">
                  <div className="text-2xl font-black text-[#00A8BF] tracking-tight">
                    INVOICE / FAKTUR
                  </div>
                  <div className="text-sm font-bold text-slate-800">
                    {invoice.invoiceNumber}
                  </div>
                  <div className="text-slate-500">
                    <span className="font-medium">Tanggal Terbit:</span> {formatDateID(invoice.issueDate)}
                  </div>
                  <div className="text-slate-500">
                    <span className="font-medium">Jatuh Tempo:</span>{' '}
                    <span className="font-semibold text-slate-800">{formatDateID(invoice.dueDate)}</span>
                  </div>
                </div>
              </div>

              {/* Bill To */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-slate-200">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Ditagihkan Kepada (Bill To):
                  </span>
                  <div className="font-bold text-slate-900 text-sm">{invoice.clientName}</div>
                  {invoice.clientCompany && (
                    <div className="font-medium text-slate-700">{invoice.clientCompany}</div>
                  )}
                  {invoice.clientAddress && (
                    <div className="text-slate-500 mt-0.5">{invoice.clientAddress}</div>
                  )}
                  {invoice.clientEmail && (
                    <div className="text-slate-500 mt-0.5">{invoice.clientEmail}</div>
                  )}
                </div>

                <div className="sm:text-right">
                  {invoice.serviceCategory && (
                    <>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Kategori Pekerjaan:
                      </span>
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 font-semibold text-slate-700 text-xs">
                        {invoice.serviceCategory}
                      </span>
                    </>
                  )}
                  <div className="text-slate-500 mt-2">
                    <span className="font-medium">Termin:</span> {invoice.paymentTerms}
                  </div>
                </div>
              </div>

              {/* Item Table */}
              <div>
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-2.5">Deskripsi Layanan / Item</th>
                      <th className="py-2.5 text-center">Qty</th>
                      <th className="py-2.5 text-right">Tarif (IDR)</th>
                      <th className="py-2.5 text-right">Total (IDR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {invoice.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 font-medium text-slate-800">
                          {item.description}
                        </td>
                        <td className="py-3 text-center text-slate-600">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="py-3 text-right text-slate-600 font-mono">
                          {formatIDR(item.rate)}
                        </td>
                        <td className="py-3 text-right font-bold text-slate-900 font-mono">
                          {formatIDR(item.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary & Bank Account */}
              <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                {/* Payment Details */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
                    <Building2 className="w-4 h-4 text-[#00A8BF]" />
                    <span>Informasi Rekening Pembayaran</span>
                  </div>
                  <div className="text-slate-600 text-xs space-y-0.5">
                    <div>
                      Bank: <strong className="text-slate-800">{invoice.bankAccount.bankName}</strong>
                    </div>
                    <div>
                      No. Rekening:{' '}
                      <strong className="text-slate-900 font-mono tracking-wider">
                        {invoice.bankAccount.accountNumber}
                      </strong>
                    </div>
                    <div>
                      Atas Nama: <strong className="text-slate-800">{invoice.bankAccount.accountHolder}</strong>
                    </div>
                  </div>
                  {invoice.notes && (
                    <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500 italic">
                      "{invoice.notes}"
                    </div>
                  )}
                </div>

                {/* Subtotal & Total */}
                <div className="space-y-2 text-right">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Subtotal:</span>
                    <span className="font-semibold text-slate-800 font-mono">{formatIDR(invoice.subtotal)}</span>
                  </div>
                  {invoice.discount > 0 && (
                    <div className="flex justify-between text-xs text-emerald-600">
                      <span>Diskon:</span>
                      <span className="font-mono">-{formatIDR(invoice.discount)}</span>
                    </div>
                  )}
                  {invoice.taxRate > 0 && (
                    <div className="flex justify-between text-xs text-slate-600">
                      <span>PPN ({invoice.taxRate}%):</span>
                      <span className="font-semibold text-slate-800 font-mono">{formatIDR(invoice.taxAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline pt-2 border-t border-slate-200">
                    <span className="font-bold text-sm text-slate-900">Total Akhir:</span>
                    <span className="text-xl font-black text-[#00A8BF] font-mono">
                      {formatIDR(invoice.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              Mata Uang Faktur: <strong className="text-slate-700">Rupiah (IDR)</strong>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-[#0B0D0F] text-white transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh PDF</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
