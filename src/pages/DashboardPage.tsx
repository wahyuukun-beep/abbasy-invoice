import React, { useState, useMemo } from 'react';
import { PageRoute, Invoice } from '../types';
import { StatCard } from '../components/dashboard/StatCard';
import { RevenueChart } from '../components/dashboard/RevenueChart';
import { RecentInvoicesTable } from '../components/dashboard/RecentInvoicesTable';
import { QuickActions } from '../components/dashboard/QuickActions';
import { InvoiceDetailModal } from '../components/invoice/InvoiceDetailModal';
import { formatIDR } from '../utils/formatters';
import { AppSettings, getEffectiveStatus } from '../hooks/useAppStore';
import {
  Wallet,
  Clock,
  AlertTriangle,
  FileCheck2,
} from 'lucide-react';

interface DashboardPageProps {
  onNavigate: (route: PageRoute) => void;
  invoices: Invoice[];
  settings?: AppSettings;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, invoices, settings }) => {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const stats = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    let totalRevenue = 0;
    let unpaidAmount = 0;
    let unpaidCount = 0;
    let overdueAmount = 0;
    let overdueCount = 0;
    let paidCount = 0;
    let issuedThisMonth = 0;

    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    for (const inv of invoices) {
      const eff = getEffectiveStatus(inv);
      const issueDate = new Date(inv.issueDate);

      if (eff === 'paid') {
        totalRevenue += inv.total;
        paidCount++;
      }
      if (eff === 'pending') {
        unpaidAmount += inv.total;
        unpaidCount++;
      }
      if (eff === 'overdue') {
        overdueAmount += inv.total;
        overdueCount++;
        unpaidAmount += inv.total;
        unpaidCount++;
      }
      if (issueDate.getMonth() === thisMonth && issueDate.getFullYear() === thisYear) {
        issuedThisMonth++;
      }
    }

    return { totalRevenue, unpaidAmount, unpaidCount, overdueAmount, overdueCount, paidCount, issuedThisMonth };
  }, [invoices]);

  const recentInvoices = useMemo(
    () => [...invoices].sort((a, b) => b.issueDate.localeCompare(a.issueDate)).slice(0, 5),
    [invoices]
  );

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Pendapatan Tertagih"
          value={formatIDR(stats.totalRevenue)}
          trendText={`${stats.paidCount} lunas`}
          trendType="positive"
          icon={Wallet}
          variant="teal"
        />
        <StatCard
          title="Menunggu Pembayaran"
          value={formatIDR(stats.unpaidAmount)}
          trendText={`${stats.unpaidCount} aktif`}
          trendType="warning"
          icon={Clock}
          variant="orange"
        />
        <StatCard
          title="Lewat Jatuh Tempo"
          value={formatIDR(stats.overdueAmount)}
          trendText={stats.overdueCount > 0 ? `${stats.overdueCount} faktur` : 'Aman'}
          trendType={stats.overdueCount > 0 ? 'negative' : 'positive'}
          icon={AlertTriangle}
          variant="rose"
        />
        <StatCard
          title="Terbit Bulan Ini"
          value={`${stats.issuedThisMonth} Faktur`}
          trendText={`${invoices.length} total`}
          trendType="neutral"
          icon={FileCheck2}
          variant="slate"
        />
      </div>

      {/* Chart + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart invoices={invoices} />
        </div>
        <div className="lg:col-span-1">
          <QuickActions onNavigate={onNavigate} />
        </div>
      </div>

      {/* Recent Invoices */}
      <RecentInvoicesTable
        invoices={recentInvoices}
        onViewAll={() => onNavigate('history')}
        onSelectInvoice={setSelectedInvoice}
      />

      <InvoiceDetailModal
        invoice={selectedInvoice}
        settings={settings}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
};
