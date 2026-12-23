'use client';

import type { LoanRow } from '@/lib/finance/loan';
import { useScreen } from '@/i18n/Screen';

export function LoanScheduleExport({rows, currency, filename}: {rows: LoanRow[]; currency: string; filename: string}) {
  const { s } = useScreen();
  function download() {
    const lines = ['Month,Payment,Interest,Principal,Balance,Currency', ...rows.map(item =>
      [item.month, item.payment.toFixed(2), item.interest.toFixed(2), item.principal.toFixed(2), item.balance.toFixed(2), currency].join(','))];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], {type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url; link.download = filename; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <div className="actions"><button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button></div>;
}
