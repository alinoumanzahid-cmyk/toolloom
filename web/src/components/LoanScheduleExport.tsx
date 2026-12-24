'use client';

import { downloadCsv } from '@/lib/csv';
import { csvHeadings } from '@/lib/csv-headings';
import type { LoanRow } from '@/lib/finance/loan';
import { useScreen } from '@/i18n/Screen';

export function LoanScheduleExport({rows, currency, filename}: {rows: LoanRow[]; currency: string; filename: string}) {
  const { s, locale } = useScreen();
  function download() {
    downloadCsv(filename, [csvHeadings(locale, 'month', 'payment', 'interest', 'principal', 'balance', 'currency'), ...rows.map(item =>
      [item.month, item.payment.toFixed(2), item.interest.toFixed(2), item.principal.toFixed(2), item.balance.toFixed(2), currency])]);
  }
  return <div className="actions"><button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button></div>;
}
