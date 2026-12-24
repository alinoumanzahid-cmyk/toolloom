'use client';

import { useState } from 'react';
import { useScreen } from '@/i18n/Screen';
import { downloadCsv } from '@/lib/csv';
import { areaPrice, cashBack, convertScale, countMoney, DENOMINATIONS, SCALE_UNITS, type ScaleUnit } from '@/lib/finance/extras';
import { payment, run } from '@/lib/finance/loanplus';
import { ACCOUNT_CURRENCIES, formatAccountMoney } from '@/lib/finance/money';
import { Card, Field, num, numOrZero } from './CalcParts';

// s('u.units') s('u.thousand') s('u.lakh') s('u.million') s('u.crore') s('u.billion') s('u.trillion')

function useCurrency(codes: readonly string[] = ACCOUNT_CURRENCIES) {
  const { s, locale } = useScreen();
  const [currency, setCurrency] = useState('USD');
  const money = (value: number) => formatAccountMoney(value, locale, currency);
  const select = (
    <label className="field"><span>{s('currency')}</span>
      <select value={currency} onChange={(e) => setCurrency(e.target.value)}>{codes.map((code) => <option key={code}>{code}</option>)}</select>
    </label>
  );
  return { currency, money, select };
}

const within = (v: number | null, max = 1e12): v is number => v !== null && v >= 0 && v <= max;
const Row = ({ label, value, id }: { label: string; value: string; id?: string }) => <div><dt>{label}</dt><dd data-testid={id}>{value}</dd></div>;

export function CashBackCalculator() {
  const { s, locale } = useScreen();
  const { currency, money, select } = useCurrency();
  const [rows, setRows] = useState([{ spend: '500', rate: '3' }, { spend: '1000', rate: '1' }]);
  const [fee, setFee] = useState('95');
  const [bonus, setBonus] = useState('0');
  const set = (i: number, key: 'spend' | 'rate', value: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)));

  const parsed = rows.map((r) => ({ spend: numOrZero(r.spend), ratePct: numOrZero(r.rate) }));
  const yearlyFee = numOrZero(fee), extra = numOrZero(bonus);
  const valid = parsed.every((r) => within(r.spend) && within(r.ratePct, 100)) && within(yearlyFee) && within(extra);
  const result = valid ? cashBack(parsed as { spend: number; ratePct: number }[], yearlyFee!, extra!) : null;

  const download = () => downloadCsv('cash-back.csv', [
    [s('category'), s('spend'), s('rate'), s('perYear'), s('currency')],
    ...(parsed as { spend: number; ratePct: number }[]).map((r, i) => [i + 1, r.spend, r.ratePct, ((r.spend * r.ratePct * 12) / 100).toFixed(2), currency]),
  ]);

  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        {select}
        {rows.map((r, i) => (
          <fieldset className="checks stack-form" key={i}>
            <legend>{s('categoryN', { n: i + 1 })}</legend>
            <div className="controls">
              <Field label={s('spend')} value={r.spend} onChange={(v) => set(i, 'spend', v)} />
              <Field label={s('rate')} value={r.rate} onChange={(v) => set(i, 'rate', v)} />
            </div>
            {rows.length > 1 && <button type="button" className="btn btn-quiet" onClick={() => setRows(rows.filter((_, j) => j !== i))}>{s('common.remove')}</button>}
          </fieldset>
        ))}
        {rows.length < 12 && <div className="actions"><button type="button" className="btn" onClick={() => setRows([...rows, { spend: '', rate: '' }])}>{s('addCategory')}</button></div>}
        <div className="controls">
          <Field label={s('fee')} value={fee} onChange={setFee} />
          <Field label={s('bonus')} value={bonus} onChange={setBonus} />
        </div>
      </Card>
      <Card title={s('results')}>
        {!result ? <p className="error" role="status">{s('error.values')}</p> : (
          <div role="status" aria-live="polite">
            <p className="calc-result">{s('net')} <strong data-testid="mt-main">{money(result.net)}</strong></p>
            <dl className="result-list">
              <Row label={s('perMonth')} value={money(result.monthly)} />
              <Row label={s('perYear')} value={money(result.yearly)} />
              <Row label={s('firstYear')} value={money(result.firstYear)} id="mt-first" />
              <Row label={s('effective')} value={`${result.effectivePct.toLocaleString(locale, { maximumFractionDigits: 2 })}%`} />
              {yearlyFee! > 0 && result.breakEvenSpend !== null && <Row label={s('breakEven')} value={money(result.breakEvenSpend)} />}
            </dl>
            <div className="actions"><button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button></div>
            <p className="muted note">{s('note')}</p>
          </div>
        )}
      </Card>
    </div>
  );
}

export function LoanPayoffCalculator() {
  const { s } = useScreen();
  const { currency, money, select } = useCurrency();
  const [balance, setBalance] = useState('10000');
  const [rate, setRate] = useState('12');
  const [monthly, setMonthly] = useState('300');
  const [extra, setExtra] = useState('100');
  const [lump, setLump] = useState('');
  const [target, setTarget] = useState('');

  const b = num(balance), r = num(rate), p = num(monthly), e = numOrZero(extra), l = numOrZero(lump), t = numOrZero(target);
  const valid = within(b) && b > 0 && within(r, 100) && within(p) && p > 0 && within(e) && within(l) && within(t, 1200) && Number.isInteger(t);
  const base = valid ? run(b, r, p) : null;
  const plan = valid && base ? run(b, r, p + e!, undefined, l!, 1) : null;
  const faster = plan && (e! > 0 || l! > 0);

  const download = () => plan && downloadCsv('loan-payoff.csv', [
    [s('month'), s('pay'), s('interestCol'), s('principal'), s('balanceCol'), s('currency')],
    ...plan.rows.map((x) => [x.month, x.payment.toFixed(2), x.interest.toFixed(2), x.principal.toFixed(2), x.balance.toFixed(2), currency]),
  ]);

  return (
    <>
      <div className="calc-grid">
        <Card title={s('details')}>
          {select}
          <div className="controls">
            <Field label={s('balance')} value={balance} onChange={setBalance} />
            <Field label={s('apr')} value={rate} onChange={setRate} />
            <Field label={s('payment')} value={monthly} onChange={setMonthly} />
            <Field label={s('extra')} value={extra} onChange={setExtra} />
            <Field label={s('lump')} value={lump} onChange={setLump} />
            <Field label={s('target')} value={target} onChange={setTarget} />
          </div>
        </Card>
        <Card title={s('results')}>
          {!valid ? <p className="error" role="status">{s('error.values')}</p> : !base || !plan ? <p className="error" role="status">{s('low')}</p> : (
            <div role="status" aria-live="polite">
              <p className="calc-result">{s('months')} <strong data-testid="mt-main">{plan.months}</strong></p>
              <dl className="result-list">
                <Row label={s('totalInterest')} value={money(plan.totalInterest)} id="mt-interest" />
                <Row label={s('totalPaid')} value={money(plan.totalPaid)} />
                {faster && <Row label={s('monthsSaved')} value={String(base.months - plan.months)} id="mt-months-saved" />}
                {faster && <Row label={s('saved')} value={money(base.totalInterest - plan.totalInterest)} />}
                {t! > 0 && <Row label={s('needed')} value={money(payment(b!, r!, t!))} id="mt-needed" />}
              </dl>
              <p className="muted note">{s('note')}</p>
            </div>
          )}
        </Card>
      </div>
      {plan && <section className="schedule">
        <h2>{s('schedule')}</h2>
        <div className="actions"><button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button></div>
        <div className="table-wrap"><table>
          <thead><tr><th scope="col">{s('month')}</th><th scope="col">{s('pay')}</th><th scope="col">{s('interestCol')}</th><th scope="col">{s('principal')}</th><th scope="col">{s('balanceCol')}</th></tr></thead>
          <tbody>{plan.rows.slice(0, 600).map((x) => <tr key={x.month}><th scope="row">{x.month}</th><td>{money(x.payment)}</td><td>{money(x.interest)}</td><td>{money(x.principal)}</td><td>{money(x.balance)}</td></tr>)}</tbody>
        </table></div>
      </section>}
    </>
  );
}

export function MoneyCounter() {
  const { s, locale } = useScreen();
  const { currency, money, select } = useCurrency(Object.keys(DENOMINATIONS));
  const [counts, setCounts] = useState<Record<string, string>>({});
  const { notes, coins } = DENOMINATIONS[currency];
  const items = [...notes.map((value) => ({ value, coin: false })), ...coins.map((value) => ({ value, coin: true }))]
    .map((d) => ({ ...d, key: `${currency}-${d.coin ? 'c' : 'n'}-${d.value}` }))
    .map((d) => ({ ...d, count: numOrZero(counts[d.key] ?? '') }));
  const valid = items.every((d) => within(d.count, 1e7) && Number.isInteger(d.count));
  const result = valid ? countMoney(items as { value: number; count: number; coin: boolean }[]) : null;
  const name = (d: { value: number; coin: boolean }) => s(d.coin ? 'coinLabel' : 'noteLabel', { value: d.value.toLocaleString(locale, { maximumFractionDigits: 2 }) });

  const download = () => downloadCsv('money-count.csv', [
    [s('denomination'), s('count'), s('subtotal'), s('currency')],
    ...items.filter((d) => d.count).map((d) => [name(d), d.count!, (d.value * d.count!).toFixed(2), currency]),
    [s('total'), '', result!.total.toFixed(2), currency],
  ]);

  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        {select}
        {[false, true].map((coin) => (
          <fieldset className="checks stack-form" key={String(coin)}>
            <legend>{s(coin ? 'coins' : 'notes')}</legend>
            <div className="controls">
              {items.filter((d) => d.coin === coin).map((d) => <Field key={d.key} label={name(d)} value={counts[d.key] ?? ''} onChange={(v) => setCounts({ ...counts, [d.key]: v })} />)}
            </div>
          </fieldset>
        ))}
        <div className="actions"><button type="button" className="btn btn-quiet" onClick={() => setCounts({})}>{s('clear')}</button></div>
      </Card>
      <Card title={s('results')}>
        {!result ? <p className="error" role="status">{s('error.values')}</p> : (
          <div role="status" aria-live="polite">
            <p className="calc-result">{s('total')} <strong data-testid="mt-main">{money(result.total)}</strong></p>
            <dl className="result-list">
              <Row label={s('countNotes')} value={result.notes.toLocaleString(locale)} id="mt-notes" />
              <Row label={s('countCoins')} value={result.coins.toLocaleString(locale)} id="mt-coins" />
            </dl>
            <div className="actions"><button type="button" className="btn" onClick={download}>{s('common.download')} CSV</button></div>
          </div>
        )}
      </Card>
    </div>
  );
}

export function ScaleConverter() {
  const { s, locale } = useScreen();
  const [value, setValue] = useState('1');
  const [from, setFrom] = useState<ScaleUnit>('million');
  const [to, setTo] = useState<ScaleUnit>('billion');
  const units = Object.keys(SCALE_UNITS) as ScaleUnit[];
  const v = num(value);
  const valid = v !== null && Math.abs(v) <= 1e15;
  const show = (n: number) => n.toLocaleString(locale, { maximumSignificantDigits: 15 });
  const select = (label: string, unit: ScaleUnit, change: (u: ScaleUnit) => void) => (
    <label className="field"><span>{label}</span>
      <select value={unit} onChange={(e) => change(e.target.value as ScaleUnit)}>{units.map((u) => <option key={u} value={u}>{s(`u.${u}`)}</option>)}</select>
    </label>
  );

  return (
    <>
      <div className="calc-grid">
        <Card title={s('details')}>
          <div className="controls">
            <Field label={s('number')} value={value} onChange={setValue} />
            {select(s('from'), from, setFrom)}
            {select(s('to'), to, setTo)}
          </div>
          <div className="actions"><button type="button" className="btn btn-quiet" onClick={() => { setFrom(to); setTo(from); }}>{s('swap')}</button></div>
        </Card>
        <Card title={s('results')}>
          {!valid ? <p className="error" role="status">{s('error.values')}</p> : (
            <div role="status" aria-live="polite">
              <p className="calc-result">{s(`u.${to}`)} <strong data-testid="mt-main">{show(convertScale(v, from, to))}</strong></p>
            </div>
          )}
        </Card>
      </div>
      {valid && <section className="schedule">
        <h2>{s('allUnits')}</h2>
        <div className="table-wrap"><table>
          <thead><tr><th scope="col">{s('unit')}</th><th scope="col">{s('number')}</th></tr></thead>
          <tbody>{units.map((u) => <tr key={u}><th scope="row">{s(`u.${u}`)}</th><td data-testid={`mt-${u}`}>{show(convertScale(v, from, u))}</td></tr>)}</tbody>
        </table></div>
      </section>}
    </>
  );
}

export function PricePerAreaCalculator() {
  const { s } = useScreen();
  const { money, select } = useCurrency();
  const [unit, setUnit] = useState<'sqft' | 'sqm'>('sqft');
  const [homes, setHomes] = useState([{ price: '300000', area: '1500' }, { price: '', area: '' }]);
  const set = (i: number, key: 'price' | 'area', value: string) => setHomes(homes.map((h, j) => (j === i ? { ...h, [key]: value } : h)));
  const results = homes.map((h) => {
    const price = num(h.price), area = num(h.area);
    return within(price) && within(area) && area > 0 ? areaPrice(price, area, unit) : null;
  });
  const bad = homes.some((h, i) => (i === 0 || h.price.trim() || h.area.trim()) && !results[i]);
  const [a, b] = results;

  return (
    <div className="calc-grid">
      <Card title={s('details')}>
        <div className="controls">
          {select}
          <label className="field"><span>{s('areaUnit')}</span>
            <select value={unit} onChange={(e) => setUnit(e.target.value as 'sqft' | 'sqm')}><option value="sqft">{s('sqft')}</option><option value="sqm">{s('sqm')}</option></select>
          </label>
        </div>
        {homes.map((h, i) => (
          <fieldset className="checks stack-form" key={i}>
            <legend>{s(i === 0 ? 'first' : 'second')}</legend>
            <div className="controls">
              <Field label={s('price')} value={h.price} onChange={(v) => set(i, 'price', v)} />
              <Field label={s('area')} value={h.area} onChange={(v) => set(i, 'area', v)} />
            </div>
          </fieldset>
        ))}
      </Card>
      <Card title={s('results')}>
        {bad && <p className="error" role="status">{s('error.values')}</p>}
        <div role="status" aria-live="polite">
          {a && <p className="calc-result">{s(unit === 'sqft' ? 'perSqft' : 'perSqm')} <strong data-testid="mt-main">{money(unit === 'sqft' ? a.perSqft : a.perSqm)}</strong></p>}
          <dl className="result-list">
            {a && <Row label={s(unit === 'sqft' ? 'perSqm' : 'perSqft')} value={money(unit === 'sqft' ? a.perSqm : a.perSqft)} id="mt-other" />}
            {b && <Row label={`${s('second')}: ${s('perSqft')}`} value={money(b.perSqft)} id="mt-second" />}
            {b && <Row label={`${s('second')}: ${s('perSqm')}`} value={money(b.perSqm)} />}
          </dl>
          {a && b && <p className="muted note">{s(a.perSqft === b.perSqft ? 'same' : a.perSqft < b.perSqft ? 'firstCheaper' : 'secondCheaper')}</p>}
        </div>
      </Card>
    </div>
  );
}
// s('same') s('firstCheaper') s('secondCheaper') s('perSqft') s('perSqm') s('first') s('second') s('coins') s('notes') s('coinLabel') s('noteLabel')
