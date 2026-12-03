import { useState, useEffect, useCallback } from 'react';
import { Invoice, InvoiceStatus } from '../types';
import { mockInvoices, mockBusinessProfile } from '../data/mockData';
import { generateInvoiceNumber } from '../utils/invoiceNumber';

/* ─── Types ─────────────────────────────────────────────── */

export interface AppSettings {
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  npwp: string;
  website: string;
  logoUrl: string; // base64 or ''

  primaryBankName: string;
  primaryBankAccount: string;
  primaryBankHolder: string;

  secondaryBankName: string;
  secondaryBankAccount: string;
  secondaryBankHolder: string;

  defaultTaxRate: number;
  defaultDueDays: number;
  invoicePrefix: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  businessName: mockBusinessProfile.businessName,
  ownerName: mockBusinessProfile.ownerName,
  email: mockBusinessProfile.email,
  phone: mockBusinessProfile.phone,
  address: mockBusinessProfile.address,
  city: mockBusinessProfile.city,
  postalCode: mockBusinessProfile.postalCode,
  npwp: mockBusinessProfile.npwp ?? '',
  website: mockBusinessProfile.website ?? '',
  logoUrl: '',
  primaryBankName: 'Bank Central Asia (BCA)',
  primaryBankAccount: '827-092-1144',
  primaryBankHolder: mockBusinessProfile.ownerName,
  secondaryBankName: 'Bank Mandiri',
  secondaryBankAccount: '137-00-1928374-1',
  secondaryBankHolder: mockBusinessProfile.ownerName,
  defaultTaxRate: 11,
  defaultDueDays: 14,
  invoicePrefix: 'INV-{YYYY}-',
};

/* ─── LocalStorage keys ─────────────────────────────────── */
const LS_INVOICES = 'abbasy_invoices_v1';
const LS_SETTINGS = 'abbasy_settings_v1';

/* ─── Helpers ───────────────────────────────────────────── */
function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Compute effective status: auto-mark pending as overdue if past due date */
export function getEffectiveStatus(invoice: Invoice): InvoiceStatus {
  if (invoice.status === 'pending') {
    const due = new Date(invoice.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (due < today) return 'overdue';
  }
  return invoice.status;
}

/* ─── Hook ──────────────────────────────────────────────── */
export function useAppStore() {
  /* Invoices */
  const [invoices, setInvoices] = useState<Invoice[]>(() =>
    loadJSON<Invoice[]>(LS_INVOICES, [...mockInvoices])
  );

  /* Settings */
  const [settings, setSettings] = useState<AppSettings>(() =>
    loadJSON<AppSettings>(LS_SETTINGS, DEFAULT_SETTINGS)
  );

  /* Persist invoices whenever they change */
  useEffect(() => {
    localStorage.setItem(LS_INVOICES, JSON.stringify(invoices));
  }, [invoices]);

  /* Persist settings whenever they change */
  useEffect(() => {
    localStorage.setItem(LS_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  /* ── Invoice CRUD ─────────────────────────────────────── */

  const addInvoice = useCallback((invoice: Invoice) => {
    setInvoices((prev) => [invoice, ...prev]);
  }, []);

  const updateInvoice = useCallback((updated: Invoice) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === updated.id ? updated : inv))
    );
  }, []);

  const deleteInvoice = useCallback((id: string) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
  }, []);

  const duplicateInvoice = useCallback(
    (source: Invoice): Invoice => {
      const allNumbers = invoices.map((i) => i.invoiceNumber);
      const newNumber = generateInvoiceNumber(allNumbers);
      const copy: Invoice = {
        ...source,
        id: crypto.randomUUID(),
        invoiceNumber: newNumber,
        status: 'draft',
        issueDate: new Date().toISOString().slice(0, 10),
        dueDate: (() => {
          const d = new Date();
          d.setDate(d.getDate() + settings.defaultDueDays);
          return d.toISOString().slice(0, 10);
        })(),
      };
      setInvoices((prev) => [copy, ...prev]);
      return copy;
    },
    [invoices, settings.defaultDueDays]
  );

  const markPaid = useCallback((id: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? { ...inv, status: inv.status === 'paid' ? 'pending' : 'paid' }
          : inv
      )
    );
  }, []);

  /* ── Settings update ──────────────────────────────────── */
  const updateSettings = useCallback((updated: AppSettings) => {
    setSettings(updated);
  }, []);

  /* ── Computed helpers ─────────────────────────────────── */
  const getNextInvoiceNumber = useCallback((): string => {
    return generateInvoiceNumber(invoices.map((i) => i.invoiceNumber));
  }, [invoices]);

  return {
    invoices,
    settings,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    duplicateInvoice,
    markPaid,
    updateSettings,
    getNextInvoiceNumber,
  };
}
