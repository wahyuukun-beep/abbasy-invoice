import React, { useState, useMemo } from 'react';
import { Invoice, InvoiceStatus, PageRoute } from '../types';
import { AppSettings, getEffectiveStatus } from '../hooks/useAppStore';
import { InvoiceStatusBadge } from '../components/invoice/InvoiceStatusBadge';
import { InvoiceDetailModal } from '../components/invoice/InvoiceDetailModal';
import { formatIDR, formatDateID } from '../utils/formatters';
import {
  Search,
  FileText,
  Eye,
  Copy,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  RotateCcw,
  Calendar,
  AlertTriangle,
  X,
} from 'lucide-react';

interface InvoiceHistoryPageProps {
  onNavigate: (route: PageRoute) => void;
  invoices: Invoice[];
  settings?: AppSettings;
  onEditInvoice: (invoice: Invoice) => void;
  onDeleteInvoice: (id: string) => void;
  onDuplicateInvoice: (source: Invoice) => Invoice;
  onMarkPaid: (id: string) => void;
}

type DateFilterMode = 'all' | 'this_month' | 'last_7_days' | 'custom';

function getDaysOverdue(dueDateStr: string): number {
  const due = new Date(dueDateStr);
  due.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffMs = today.getTime() - due.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export const InvoiceHistoryPage: React.FC<InvoiceHistoryPageProps> = ({
  onNavigate,
  invoices,
  settings,
  onEditInvoice,
  onDeleteInvoice,
  onDuplicateInvoice,
  onMarkPaid,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all');
  const [dateMode, setDateMode] = useState<DateFilterMode>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  /* Compute effective statuses once */
  const enrichedInvoices = useMemo(
    () =>
      invoices.map((inv) => ({
        invoice: inv,
        effectiveStatus: getEffectiveStatus(inv),
      })),
    [invoices]
  );

  /* Status counts */
  const statusOptions: { id: 'all' | InvoiceStatus; label: string; count: number }[] = useMemo(
    () => [
      { id: 'all', label: 'Semua', count: enrichedInvoices.length },
      {
        id: 'paid',
        label: 'Lunas',
        count: enrichedInvoices.filter((x) => x.effectiveStatus === 'paid').length,
      },
      {
        id: 'pending',
        label: 'Menunggu',
        count: enrichedInvoices.filter((x) => x.effectiveStatus === 'pending').length,
      },
      {
        id: 'overdue',
        label: 'Jatuh Tempo',
        count: enrichedInvoices.filter((x) => x.effectiveStatus === 'overdue').length,
      },
      {
        id: 'draft',
        label: 'Draf',
        count: enrichedInvoices.filter((x) => x.effectiveStatus === 'draft').length,
      },
    ],
    [enrichedInvoices]
  );

  /* Filtered & sorted list */
  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    return enrichedInvoices
      .filter(({ invoice: inv, effectiveStatus }) => {
        /* 1. Search by invoice number or client name (plus company/service) */
        const matchesSearch =
          !q ||
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.clientName.toLowerCase().includes(q) ||
          (inv.clientCompany && inv.clientCompany.toLowerCase().includes(q)) ||
          inv.serviceCategory.toLowerCase().includes(q);

        if (!matchesSearch) return false;

        /* 2. Status filter */
        if (statusFilter !== 'all' && effectiveStatus !== statusFilter) {
          return false;
        }

        /* 3. Date filter (based on issueDate) */
        if (dateMode === 'this_month') {
          const d = new Date(inv.issueDate);
          if (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) {
            return false;
          }
        } else if (dateMode === 'last_7_days') {
          const d = new Date(inv.issueDate);
          d.setHours(0, 0, 0, 0);
          if (d < sevenDaysAgo) return false;
        } else if (dateMode === 'custom') {
          if (dateFrom && inv.issueDate < dateFrom) return false;
          if (dateTo && inv.issueDate > dateTo) return false;
        }

        return true;
      })
      .sort((a, b) => b.invoice.issueDate.localeCompare(a.invoice.issueDate));
  }, [enrichedInvoices, searchQuery, statusFilter, dateMode, dateFrom, dateTo]);

  const handleDuplicate = (inv: Invoice, e: React.MouseEvent) => {
    e.stopPropagation();
    const copy = onDuplicateInvoice(inv);
    showToast(`Faktur ${inv.invoiceNumber} diduplikasi sebagai ${copy.invoiceNumber} (Draf).`);
  };

  const handleTogglePaid = (inv: Invoice, e: React.MouseEvent) => {
    e.stopPropagation();
    onMarkPaid(inv.id);
    const nextLabel = inv.status === 'paid' ? 'Belum Lunas (Pending)' : 'Lunas (Paid)';
    showToast(`Status ${inv.invoiceNumber} diubah menjadi ${nextLabel}.`);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    onDeleteInvoice(deleteTarget.id);
    showToast(`Faktur ${deleteTarget.invoiceNumber} telah dihapus.`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="text-emerald-600 hover:text-emerald-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berdasarkan nomor faktur atau nama klien..."
              className="w-full pl-10 pr-8 py-2 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:border-[#00A8BF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00A8BF]/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                title="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Date Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#00A8BF]" />
              <span>Tanggal Terbit:</span>
            </span>
            <select
              value={dateMode}
              onChange={(e) => setDateMode(e.target.value as DateFilterMode)}
              className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00A8BF]"
            >
              <option value="all">Semua Tanggal</option>
              <option value="this_month">Bulan Ini</option>
              <option value="last_7_days">7 Hari Terakhir</option>
              <option value="custom">Rentang Tanggal</option>
            </select>

            {dateMode === 'custom' && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  aria-label="Dari tanggal"
                  className="px-2.5 py-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00A8BF]"
                />
                <span className="text-xs text-slate-400">s/d</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  aria-label="Sampai tanggal"
                  className="px-2.5 py-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#00A8BF]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1">
          {statusOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStatusFilter(opt.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                statusFilter === opt.id
                  ? 'bg-[#00A8BF] text-white shadow-xs shadow-[#00A8BF]/30'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              <span>{opt.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  statusFilter === opt.id ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {opt.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-5">Nomor Faktur</th>
                <th className="py-3.5 px-5">Klien & Layanan</th>
                <th className="py-3.5 px-5">Tgl Terbit</th>
                <th className="py-3.5 px-5">Jatuh Tempo</th>
                <th className="py-3.5 px-5 text-right">Total (IDR)</th>
                <th className="py-3.5 px-5 text-center">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map(({ invoice, effectiveStatus }) => {
                  const isPaid = effectiveStatus === 'paid';
                  const isOverdue = effectiveStatus === 'overdue';
                  const overdueDays = isOverdue ? getDaysOverdue(invoice.dueDate) : 0;

                  return (
                    <tr
                      key={invoice.id}
                      className={`hover:bg-slate-50/70 transition-colors group cursor-pointer ${
                        isOverdue ? 'bg-rose-50/20' : ''
                      }`}
                      onClick={() => setSelectedInvoice(invoice)}
                    >
                      {/* Invoice Number */}
                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-[#00A8BF]/10 group-hover:text-[#00A8BF] transition-colors">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-bold text-[#20292D] group-hover:text-[#00A8BF] transition-colors">
                              {invoice.invoiceNumber}
                            </span>
                            {isOverdue && overdueDays > 0 && (
                              <div className="text-[10px] font-semibold text-rose-600">
                                Terlambat {overdueDays} hari
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Client */}
                      <td className="py-4 px-5">
                        <div className="font-semibold text-slate-900 max-w-xs truncate">
                          {invoice.clientName}
                        </div>
                        <div className="text-[11px] text-slate-400 max-w-xs truncate">
                          {invoice.serviceCategory || invoice.clientEmail || '—'}
                        </div>
                      </td>

                      {/* Issue Date */}
                      <td className="py-4 px-5 whitespace-nowrap text-slate-500">
                        {formatDateID(invoice.issueDate)}
                      </td>

                      {/* Due Date */}
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span className={isOverdue ? 'text-rose-600 font-bold' : 'text-slate-700 font-semibold'}>
                          {formatDateID(invoice.dueDate)}
                        </span>
                      </td>

                      {/* Total */}
                      <td className="py-4 px-5 whitespace-nowrap text-right font-bold text-slate-900 text-sm font-mono">
                        {formatIDR(invoice.total)}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-5 whitespace-nowrap text-center">
                        <InvoiceStatusBadge status={effectiveStatus} />
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-5 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Mark Paid / Unpaid */}
                          <button
                            type="button"
                            onClick={(e) => handleTogglePaid(invoice, e)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isPaid
                                ? 'text-emerald-600 bg-emerald-50 hover:bg-amber-50 hover:text-amber-600'
                                : 'text-slate-500 hover:text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={isPaid ? 'Tandai Belum Lunas (Unpaid)' : 'Tandai Lunas (Paid)'}
                          >
                            {isPaid ? <RotateCcw className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                          </button>

                          {/* Preview / PDF */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedInvoice(invoice);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#00A8BF] hover:bg-[#00A8BF]/10 transition-colors"
                            title="Pratinjau & Unduh PDF"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Edit */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditInvoice(invoice);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#FF8A3D] hover:bg-[#FF8A3D]/10 transition-colors"
                            title="Edit Faktur"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {/* Duplicate */}
                          <button
                            type="button"
                            onClick={(e) => handleDuplicate(invoice, e)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                            title="Duplikasi Faktur"
                          >
                            <Copy className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(invoice);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Hapus Faktur"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-600">Tidak ada faktur yang cocok</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Coba ubah filter status, rentang tanggal, atau kata kunci pencarian Anda.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Summary */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Menampilkan <strong className="text-slate-800">{filteredInvoices.length}</strong> dari{' '}
            <strong className="text-slate-800">{invoices.length}</strong> faktur tersimpan
          </div>
          <div className="font-semibold text-slate-700">
            Total Nilai Tampil:{' '}
            <span className="text-[#00A8BF] font-bold font-mono">
              {formatIDR(filteredInvoices.reduce((s, x) => s + x.invoice.total, 0))}
            </span>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-[#20292D]">Hapus Faktur?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Anda yakin ingin menghapus faktur{' '}
                <strong className="text-slate-800">{deleteTarget.invoiceNumber}</strong> untuk{' '}
                <strong className="text-slate-800">{deleteTarget.clientName}</strong>? Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 py-2.5 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-colors"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Detail / PDF Modal */}
      <InvoiceDetailModal
        invoice={selectedInvoice}
        settings={settings}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
};
