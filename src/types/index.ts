export type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'draft';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branch?: string;
  qrisEnabled?: boolean;
}

export interface BusinessProfile {
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  npwp?: string;
  website?: string;
  logoUrl?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  clientCompany?: string;
  clientAddress?: string;
  clientPhone?: string;
  serviceCategory: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
  subtotal: number;
  taxRate: number; // e.g. 11 for 11% PPN
  taxAmount: number;
  discount: number;
  total: number;
  currency: 'IDR';
  notes?: string;
  paymentTerms: string;
  bankAccount: BankAccount;
}

export interface DashboardStats {
  totalRevenue: number;
  revenueGrowth: number;
  unpaidAmount: number;
  unpaidCount: number;
  overdueAmount: number;
  overdueCount: number;
  invoicesIssuedMonth: number;
  paidCount: number;
}

export type PageRoute = 'dashboard' | 'create' | 'history' | 'settings';
