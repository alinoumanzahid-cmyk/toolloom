'use client';

import { useState } from 'react';
import { checkMortgage, mortgage } from '@/lib/finance/mortgage';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num, numOrZero } from './CalcParts';
import { Regional, useMoney } from './Regional';
import { areaOf, currencyOf, type Region } from '@/lib/region';
import { run } from '@/lib/finance/loanplus';
import { yearlySummary } from '@/lib/finance/loan';
import { LoanScheduleExport } from './LoanScheduleExport';

const ERROR_KEYS: Record<string, string> = {
  'Enter the home price.': 'error.homePrice',
  'Amounts cannot be negative.': 'error.negative',
  'The down payment must be less than the home price.': 'error.downPayment',
  'The interest rate must be between 0% and 50%.': 'error.rate',
};

// Example figures to start from, not market rates or local rules.
const START = {
  us: { price: '400000', down: '80000', rate: '6.5', years: '30', tax: '4800', ins: '1500' },
  ca: { price: '600000', down: '120000', rate: '5', years: '25', tax: '4200', ins: '1200' },
  gb: { price: '300000', down: '45000', rate: '5', years: '25', tax: '', ins: '300' },
  eu: { price: '300000', down: '60000', rate: '4', years: '25', tax: '', ins: '300' },
  other: { price: '400000', down: '80000', rate: '6.5', years: '30', tax: '4800', ins: '1500' },
};

export function MortgageCalculator() {
  return <Regional>{(r) => <Mortgage region={r} />}</Regional>;
}

function Mortgage({ region }: { region: Region }) {
  const d = START[areaOf(region)];
  const formatMoney = useMoney();
  const { s } = useScreen();
  const [price, setPrice] = useState(d.price);
  const [down, setDown] = useState(d.down);
  const [rate, setRate] = useState(d.rate);
  const [years, setYears] = useState(d.years);
  const [tax, setTax] = useState(d.tax);
  const [ins, setIns] = useState(d.ins);
  const [hoa, setHoa] = useState('');
  const [extra,setExtra]=useState('0');
  const [pmi,setPmi]=useState('0');
  const [showYears, setShowYears] = useState(false);

  const input = { homePrice: num(price) ?? 0, downPayment: num(down) ?? 0, annualRate: num(rate) ?? -1, years: num(years) ?? 0, propertyTaxPerYear: num(tax) ?? 0, insurancePerYear: num(ins) ?? 0, hoaPerMonth: num(hoa) ?? 0 };
  const extraAmount=numOrZero(extra), mortgageInsurance=numOrZero(pmi);
  const error = checkMortgage(input) || (extraAmount===null || mortgageInsurance===null || extraAmount<0 || mortgageInsurance<0 ? 'Amounts cannot be negative.' : null);
  const termMatch = error?.match(/^The loan term must be between 1 and (\d+) years\.$/);
  // s('error.homePrice') s('error.negative') s('error.downPayment') s('error.rate') s('error.term')
  const errorText = !error ? null : termMatch ? s('error.term', { max: termMatch[1] }) : ERROR_KEYS[error] ? s(ERROR_KEYS[error]) : error;
  const r = error ? null : mortgage(input);
  const schedule=r?run(r.loanAmount,input.annualRate,r.principalAndInterest+(extraAmount??0),Math.round(input.years*12)):null;
  const yearly=schedule?yearlySummary(schedule.rows):r?.years??[];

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
          <Field label={s('extra')} value={extra} onChange={setExtra}/>
          <Field label={s('mort.pmi')} value={pmi} onChange={setPmi}/>
        </div>
      </Card>
      <Card title={s('monthly')}>
        {error ? <p className="error" role="status">{errorText}</p> : r && (
          <>
            <dl className="result-list" aria-live="polite" aria-atomic="true">
              <div><dt>{s('totalMonthly')}</dt><dd data-testid="mort-total"><strong>{formatMoney(r.totalMonthly+(extraAmount??0)+(mortgageInsurance??0))}</strong></dd></div>
              <div><dt>{s('principalInterest')}</dt><dd data-testid="mort-pi">{formatMoney(r.principalAndInterest)}</dd></div>
              {r.tax > 0 && <div><dt>{s('propertyTax')}</dt><dd>{formatMoney(r.tax)}</dd></div>}
              {r.insurance > 0 && <div><dt>{s('homeInsurance')}</dt><dd>{formatMoney(r.insurance)}</dd></div>}
              {r.hoa > 0 && <div><dt>{s('hoa')}</dt><dd>{formatMoney(r.hoa)}</dd></div>}
              <div><dt>{s('loanAmount')}</dt><dd data-testid="mort-loan">{s('loanDetail', { amount: formatMoney(r.loanAmount), percent: String(r.downPercent) })}</dd></div>
              {(mortgageInsurance??0)>0 && <div><dt>{s('mort.pmi')}</dt><dd>{formatMoney(mortgageInsurance!)}</dd></div>}
              <div><dt>{s('totalInterest')}</dt><dd data-testid="mort-interest">{formatMoney(schedule?.totalInterest ?? r.totalInterest)}</dd></div>
              {(extraAmount??0)>0 && schedule && <><div><dt>{s('extra')}</dt><dd>{formatMoney(extraAmount!)}</dd></div><div><dt>{s('saved')}</dt><dd>{formatMoney(r.totalInterest-schedule.totalInterest)}</dd></div><div><dt>{s('loan.monthsSaved')}</dt><dd>{Math.round(input.years*12)-schedule.months}</dd></div></>}
            </dl>
            {(region === 'us' || region === 'other' || (mortgageInsurance??0)>0) && <p className="muted"><small>{s('pmiNote')}</small></p>}
            {schedule && <LoanScheduleExport rows={schedule.rows} currency={currencyOf(region)||''} filename="mortgage-repayment-schedule.csv"/>}
            <div className="actions"><button type="button" className="btn" onClick={() => setShowYears((v) => !v)}>{showYears ? s('hideYears') : s('showYears')}</button></div>
            {showYears && (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>{s('col.year')}</th><th>{s('col.principal')}</th><th>{s('col.interest')}</th><th>{s('col.balance')}</th></tr></thead>
                  <tbody>{yearly.map((y) => <tr key={y.year}><td>{y.year}</td><td>{formatMoney(y.principal)}</td><td>{formatMoney(y.interest)}</td><td>{formatMoney(y.balance)}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
