'use client';

import { useState } from 'react';
import { checkMortgage, mortgage } from '@/lib/finance/mortgage';
import { formatMoney } from '@/lib/finance/money';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

const ERROR_KEYS: Record<string, string> = {
  'Enter the home price.': 'error.homePrice',
  'Amounts cannot be negative.': 'error.negative',
  'The down payment must be less than the home price.': 'error.downPayment',
  'The interest rate must be between 0% and 50%.': 'error.rate',
};

export function MortgageCalculator() {
  const { s } = useScreen();
  const [price, setPrice] = useState('400000');
  const [down, setDown] = useState('80000');
  const [rate, setRate] = useState('6.5');
  const [years, setYears] = useState('30');
  const [tax, setTax] = useState('4800');
  const [ins, setIns] = useState('1500');
  const [hoa, setHoa] = useState('');
  const [showYears, setShowYears] = useState(false);

  const input = { homePrice: num(price) ?? 0, downPayment: num(down) ?? 0, annualRate: num(rate) ?? -1, years: num(years) ?? 0, propertyTaxPerYear: num(tax) ?? 0, insurancePerYear: num(ins) ?? 0, hoaPerMonth: num(hoa) ?? 0 };
  const error = checkMortgage(input);
  const termMatch = error?.match(/^The loan term must be between 1 and (\d+) years\.$/);
  // s('error.homePrice') s('error.negative') s('error.downPayment') s('error.rate') s('error.term')
  const errorText = !error ? null : termMatch ? s('error.term', { max: termMatch[1] }) : ERROR_KEYS[error] ? s(ERROR_KEYS[error]) : error;
  const r = error ? null : mortgage(input);

  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls">
          <Field label={s('homePrice')} value={price} onChange={setPrice} />
          <Field label={s('downPayment')} hint={s('hint.amount')} value={down} onChange={setDown} />
          <Field label={s('rate')} value={rate} onChange={setRate} />
          <Field label={s('term')} value={years} onChange={setYears} />
          <Field label={s('tax')} hint={s('hint.optional')} value={tax} onChange={setTax} />
          <Field label={s('insurance')} hint={s('hint.optional')} value={ins} onChange={setIns} />
          <Field label={s('hoaMonthly')} hint={s('hint.optional')} value={hoa} onChange={setHoa} />
        </div>
      </Card>
      <Card title={s('monthly')}>
        {error ? <p className="error" role="status">{errorText}</p> : r && (
          <>
            <dl className="result-list" role="status" aria-live="polite">
              <div><dt>{s('totalMonthly')}</dt><dd data-testid="mort-total"><strong>{formatMoney(r.totalMonthly)}</strong></dd></div>
              <div><dt>{s('principalInterest')}</dt><dd data-testid="mort-pi">{formatMoney(r.principalAndInterest)}</dd></div>
              {r.tax > 0 && <div><dt>{s('propertyTax')}</dt><dd>{formatMoney(r.tax)}</dd></div>}
              {r.insurance > 0 && <div><dt>{s('homeInsurance')}</dt><dd>{formatMoney(r.insurance)}</dd></div>}
              {r.hoa > 0 && <div><dt>{s('hoa')}</dt><dd>{formatMoney(r.hoa)}</dd></div>}
              <div><dt>{s('loanAmount')}</dt><dd data-testid="mort-loan">{s('loanDetail', { amount: formatMoney(r.loanAmount), percent: String(r.downPercent) })}</dd></div>
              <div><dt>{s('totalInterest')}</dt><dd data-testid="mort-interest">{formatMoney(r.totalInterest)}</dd></div>
            </dl>
            <p className="muted"><small>{s('pmiNote')}</small></p>
            <div className="actions"><button type="button" className="btn" onClick={() => setShowYears((v) => !v)}>{showYears ? s('hideYears') : s('showYears')}</button></div>
            {showYears && (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>{s('col.year')}</th><th>{s('col.principal')}</th><th>{s('col.interest')}</th><th>{s('col.balance')}</th></tr></thead>
                  <tbody>{r.years.map((y) => <tr key={y.year}><td>{y.year}</td><td>{formatMoney(y.principal)}</td><td>{formatMoney(y.interest)}</td><td>{formatMoney(y.balance)}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
