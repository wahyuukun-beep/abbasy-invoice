import React from 'react';
import { Invoice, PageRoute } from '../../types';
import { InvoiceStatusBadge } from '../invoice/InvoiceStatusBadge';
import { formatIDR, formatDateID } from '../../utils/formatters';
import { ArrowRight, Eye, ChevronRight, FileText } from 'lucide-react';

interface RecentInvoicesTableProps {
  invoices: Invoice[];
  onViewAll: () => void;
  onSelectInvoice?: (invoice: Invoice) => void;
}

export const RecentInvoicesTable: React.FC<RecentInvoicesTableProps> = ({
  invoices,
  onViewAll,
  onSelectInvoice,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Table Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900 text-sm">
          Faktur Terbaru
        </h3>

        <button
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#00A8BF] hover:text-[#008FA6] transition-colors cursor-pointer"
        >
          <span>Semua</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3.5 px-6">Nomor Faktur</th>
              <th className="py-3.5 px-6">Klien & Layanan</th>
              <th className="py-3.5 px-6">Jatuh Tempo</th>
              <th className="py-3.5 px-6 text-right">Total Nominal</th>
              <th className="py-3.5 px-6 text-center">Status</th>
              <th className="py-3.5 px-6 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.slice(0, 5).map((invoice) => (
              <tr
                key={invoice.id}
                className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                onClick={() => onSelectInvoice?.(invoice)}
              >
                {/* Invoice No */}
                <td className="py-4 px-6 whitespace-nowrap">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-[#00A8BF]/10 group-hover:text-[#00A8BF] transition-colors">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-[#20292D] group-hover:text-[#00A8BF] transition-colors">
                        {invoice.invoiceNumber}
                      </span>
                      <div className="text-[11px] text-slate-400">
                        Terbit: {formatDateID(invoice.issueDate)}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Client & Service */}
                <td className="py-4 px-6">
                  <div className="font-semibold text-[#20292D] max-w-xs truncate">
                    {invoice.clientName}
                  </div>
                  <div className="text-[11px] text-slate-500 max-w-xs truncate">
                    {invoice.serviceCategory}
                  </div>
                </td>

                {/* Due Date */}
                <td className="py-4 px-6 whitespace-nowrap text-slate-600 font-medium">
                  {formatDateID(invoice.dueDate)}
                </td>

                {/* Total */}
                <td className="py-4 px-6 whitespace-nowrap text-right">
                  <span className="font-bold text-[#20292D] text-sm">
                    {formatIDR(invoice.total)}
                  </span>
                  <div className="text-[10px] text-slate-400">
                    {invoice.taxRate > 0 ? `Termasuk PPN ${invoice.taxRate}%` : 'Tanpa PPN'}
                  </div>
                </td>

                {/* Status */}
                <td className="py-4 px-6 whitespace-nowrap text-center">
                  <InvoiceStatusBadge status={invoice.status} />
                </td>

                {/* Action */}
                <td className="py-4 px-6 whitespace-nowrap text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectInvoice?.(invoice);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-[#00A8BF] hover:bg-[#00A8BF]/10 transition-colors"
                    title="Pratinjau Faktur"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-semibold">Detail</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
