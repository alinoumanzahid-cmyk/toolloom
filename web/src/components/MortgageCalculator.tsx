'use client';

import { useState } from 'react';
import { checkMortgage, mortgage } from '@/lib/finance/mortgage';
import { formatMoney } from '@/lib/finance/money';
import { Card, Field, num } from './CalcParts';

export function MortgageCalculator() {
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
  const r = error ? null : mortgage(input);

  return (
    <div className="calc-grid">
      <Card title="Mortgage details">
        <div className="controls">
          <Field label="Home price" value={price} onChange={setPrice} />
          <Field label="Down payment" hint="amount" value={down} onChange={setDown} />
          <Field label="Interest rate (% a year)" value={rate} onChange={setRate} />
          <Field label="Loan term (years)" value={years} onChange={setYears} />
          <Field label="Property tax (a year)" hint="optional" value={tax} onChange={setTax} />
          <Field label="Home insurance (a year)" hint="optional" value={ins} onChange={setIns} />
          <Field label="HOA fees (a month)" hint="optional" value={hoa} onChange={setHoa} />
        </div>
      </Card>
      <Card title="Monthly payment">
        {error ? <p className="error" role="status">{error}</p> : r && (
          <>
            <dl className="result-list" role="status" aria-live="polite">
              <div><dt>Total monthly payment</dt><dd data-testid="mort-total"><strong>{formatMoney(r.totalMonthly)}</strong></dd></div>
              <div><dt>Loan repayment (principal and interest)</dt><dd data-testid="mort-pi">{formatMoney(r.principalAndInterest)}</dd></div>
              {r.tax > 0 && <div><dt>Property tax</dt><dd>{formatMoney(r.tax)}</dd></div>}
              {r.insurance > 0 && <div><dt>Home insurance</dt><dd>{formatMoney(r.insurance)}</dd></div>}
              {r.hoa > 0 && <div><dt>HOA fees</dt><dd>{formatMoney(r.hoa)}</dd></div>}
              <div><dt>Loan amount</dt><dd data-testid="mort-loan">{formatMoney(r.loanAmount)} ({r.downPercent}% down)</dd></div>
              <div><dt>Total interest over the loan</dt><dd data-testid="mort-interest">{formatMoney(r.totalInterest)}</dd></div>
            </dl>
            <p className="muted"><small>Does not include mortgage insurance (PMI), which lenders usually require when the down payment is under 20%. Ask your lender for exact figures.</small></p>
            <div className="actions"><button type="button" className="btn" onClick={() => setShowYears((v) => !v)}>{showYears ? 'Hide' : 'Show'} year-by-year balance</button></div>
            {showYears && (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Year</th><th>Principal paid</th><th>Interest paid</th><th>Balance at year end</th></tr></thead>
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
