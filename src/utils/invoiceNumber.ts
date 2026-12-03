/**
 * Generate the next invoice number based on existing ones.
 * Format: INV-YYYY-NNNN  (e.g. INV-2026-0043)
 */
export function generateInvoiceNumber(existingNumbers: string[] = []): string {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;

  const maxSeq = existingNumbers
    .filter((n) => n.startsWith(prefix))
    .map((n) => parseInt(n.replace(prefix, ''), 10))
    .filter((n) => !isNaN(n))
    .reduce((max, n) => Math.max(max, n), 42); // default start at 42 (from mock data)

  const next = maxSeq + 1;
  return `${prefix}${String(next).padStart(4, '0')}`;
}

/**
 * Returns today's date as YYYY-MM-DD
 */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Returns a date N days from today as YYYY-MM-DD
 */
export function addDaysISO(days: number, from?: string): string {
  const base = from ? new Date(from) : new Date();
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}
