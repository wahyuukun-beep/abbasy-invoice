import React, { useState } from 'react';
import { Invoice, PageRoute } from './types';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { CreateInvoicePage } from './pages/CreateInvoicePage';
import { InvoiceHistoryPage } from './pages/InvoiceHistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { useAppStore } from './hooks/useAppStore';

export const App: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<PageRoute>('dashboard');
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);

  const store = useAppStore();

  /* Navigate, clearing edit state unless going to 'create' intentionally */
  const handleRouteChange = (route: PageRoute) => {
    if (route !== 'create') setEditingInvoice(null);
    setCurrentRoute(route);
  };

  /* Called from History page — load invoice into edit mode */
  const handleEditInvoice = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setCurrentRoute('create');
  };

  /* Called from CreateInvoicePage on save / draft */
  const handleSaveInvoice = (invoice: Invoice) => {
    if (editingInvoice && editingInvoice.id === invoice.id) {
      store.updateInvoice(invoice);
    } else {
      store.addInvoice(invoice);
    }
  };

  const renderContent = () => {
    switch (currentRoute) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={handleRouteChange}
            invoices={store.invoices}
            settings={store.settings}
          />
        );
      case 'create':
        return (
          <CreateInvoicePage
            /* remount on new vs edit so useState initializers fire correctly */
            key={editingInvoice?.id ?? 'new-invoice'}
            onNavigate={handleRouteChange}
            onSave={handleSaveInvoice}
            editInvoice={editingInvoice}
            settings={store.settings}
            allInvoiceNumbers={store.invoices.map((i) => i.invoiceNumber)}
          />
        );
      case 'history':
        return (
          <InvoiceHistoryPage
            onNavigate={handleRouteChange}
            invoices={store.invoices}
            settings={store.settings}
            onEditInvoice={handleEditInvoice}
            onDeleteInvoice={store.deleteInvoice}
            onDuplicateInvoice={store.duplicateInvoice}
            onMarkPaid={store.markPaid}
          />
        );
      case 'settings':
        return (
          <SettingsPage
            onNavigate={handleRouteChange}
            settings={store.settings}
            onSave={store.updateSettings}
          />
        );
      default:
        return <DashboardPage onNavigate={handleRouteChange} invoices={store.invoices} />;
    }
  };

  return (
    <AppLayout
      currentRoute={currentRoute}
      onRouteChange={handleRouteChange}
      invoiceCount={store.invoices.length}
      businessName={store.settings.businessName}
    >
      {renderContent()}
    </AppLayout>
  );
};

export default App;
