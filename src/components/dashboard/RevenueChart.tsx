import React, { useMemo } from 'react';
import { Invoice } from '../../types';
import { TrendingUp } from 'lucide-react';
import { formatIDR } from '../../utils/formatters';

interface RevenueChartProps {
  invoices: Invoice[];
}

export const RevenueChart: React.FC<RevenueChartProps> = ({ invoices }) => {
  const chartData = useMemo(() => {
    const now = new Date();
    const months: { month: string; short: string; amount: number; isCurrent: boolean }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = d.getMonth();
      const isCurrent = i === 0;

      const amount = invoices
        .filter((inv) => {
          if (inv.status !== 'paid') return false;
          const pd = new Date(inv.issueDate);
          return pd.getFullYear() === year && pd.getMonth() === month;
        })
        .reduce((sum, inv) => sum + inv.total, 0);

      months.push({
        month: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d),
        short: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d),
        amount,
        isCurrent,
      });
    }
    return months;
  }, [invoices]);

  const maxAmount = Math.max(...chartData.map((d) => d.amount), 1);
  const totalPaid = chartData.reduce((s, d) => s + d.amount, 0);
  const avgMonthly = Math.round(totalPaid / 6);
  const currentMonth = chartData[chartData.length - 1];
  const prevMonth = chartData[chartData.length - 2];
  const growth =
    prevMonth.amount > 0
      ? (((currentMonth.amount - prevMonth.amount) / prevMonth.amount) * 100).toFixed(1)
      : null;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-slate-900 text-sm">
            Pendapatan Tertagih
          </h3>
          <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#00A8BF]/10 text-[#008FA6]">
            6 Bulan
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-slate-400">Rata-rata {formatIDR(avgMonthly)}</span>
          {growth !== null && (
            <div
              className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-lg ${
                parseFloat(growth) >= 0
                  ? 'text-emerald-600 bg-emerald-50'
                  : 'text-rose-600 bg-rose-50'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{parseFloat(growth) >= 0 ? '+' : ''}{growth}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Bar Chart */}
      <div className="pt-8 pb-4">
        <div className="h-52 flex items-end gap-3 sm:gap-6 justify-between px-2">
          {chartData.map((item) => {
            const heightPercent = maxAmount > 0 ? Math.round((item.amount / maxAmount) * 100) : 4;
            return (
              <div
                key={item.month}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
              >
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none text-center">
                  <span className="text-[11px] font-bold text-white bg-[#0B0D0F] px-2 py-1 rounded-md shadow-lg whitespace-nowrap">
                    {item.amount > 0 ? formatIDR(item.amount) : 'Rp 0'}
                  </span>
                </div>
                <div className="w-full max-w-[48px] bg-slate-100 rounded-t-xl overflow-hidden flex flex-col justify-end relative h-full">
                  <div
                    style={{ height: `${Math.max(heightPercent, 3)}%` }}
                    className={`w-full rounded-t-xl transition-all duration-500 ${
                      item.isCurrent
                        ? 'bg-gradient-to-t from-[#00A8BF] to-[#00C2DC] shadow-md shadow-[#00A8BF]/30'
                        : item.amount > 0
                        ? 'bg-slate-300 group-hover:bg-[#00A8BF]/40'
                        : 'bg-slate-100'
                    }`}
                  />
                  {item.isCurrent && item.amount > 0 && (
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#FF8A3D]" />
                  )}
                </div>
                <div className="text-center">
                  <span className={`text-xs block font-semibold ${item.isCurrent ? 'text-[#00A8BF]' : 'text-slate-500'}`}>
                    {item.short}
                  </span>
                  <span className="text-[10px] text-slate-400 block">
                    {item.amount > 0
                      ? item.amount >= 1_000_000
                        ? `${(item.amount / 1_000_000).toFixed(1).replace('.', ',')}jt`
                        : `${(item.amount / 1_000).toFixed(0)}rb`
                      : '—'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-[#00A8BF] shrink-0" />
          <div>
            <div className="text-[11px] text-slate-500 font-medium">Bulan Ini</div>
            <div className="text-xs font-bold text-[#20292D]">{formatIDR(currentMonth.amount)}</div>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-[#FF8A3D] shrink-0" />
          <div>
            <div className="text-[11px] text-slate-500 font-medium">Belum Dibayar</div>
            <div className="text-xs font-bold text-[#20292D]">
              {formatIDR(invoices.filter(i => i.status === 'pending').reduce((s, i) => s + i.total, 0))}
            </div>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-rose-500 shrink-0" />
          <div>
            <div className="text-[11px] text-slate-500 font-medium">Jatuh Tempo</div>
            <div className="text-xs font-bold text-[#20292D]">
              {formatIDR(
                invoices
                  .filter(i => {
                    if (i.status !== 'pending') return false;
                    return new Date(i.dueDate) < new Date();
                  })
                  .reduce((s, i) => s + i.total, 0)
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
