'use client';

import { useState } from 'react';
import { ACCOUNT_CURRENCIES,formatAccountMoney } from '@/lib/finance/money';
import { fuelTrip, type DistanceUnit, type EfficiencyUnit, type PriceUnit } from '@/lib/units/fuel';
import { Card, Field, num } from './CalcParts';
import { Regional, useMoney } from './Regional';
import { areaOf, type Area, type Region } from '@/lib/region';
import { useScreen } from '@/i18n/Screen';

type Trip = { distance: string; dUnit: DistanceUnit; eff: string; eUnit: EfficiencyUnit; price: string; pUnit: PriceUnit };
const metric: Trip = { distance: '300', dUnit: 'km', eff: '7', eUnit: 'l100', price: '1.60', pUnit: 'l' };
// The units each region uses, with example figures.
const START: Record<Area, Trip> = {
  us: { distance: '300', dUnit: 'mi', eff: '28', eUnit: 'mpgus', price: '3.20', pUnit: 'usgal' },
  gb: { distance: '200', dUnit: 'mi', eff: '45', eUnit: 'mpguk', price: '1.40', pUnit: 'l' },
  eu: { ...metric, eff: '6.5', price: '1.75' },
  ca: { ...metric, eff: '8' },
  other: metric,
};

export function FuelCostCalculator() {
  return <Regional>{(r) => <FuelCost region={r} />}</Regional>;
}

function FuelCost({ region }: { region: Region }) {
  const { s,locale } = useScreen();
  const regionalMoney = useMoney();
  const [currency,setCurrency]=useState('');
  const [roundTrip,setRoundTrip]=useState(false);
  const [travellers,setTravellers]=useState('1');
  const formatMoney=(value:number)=>currency?formatAccountMoney(value,locale,currency):regionalMoney(value);
  const start = START[areaOf(region)];
  const [distance, setDistance] = useState(start.distance);
  const [dUnit, setDUnit] = useState<DistanceUnit>(start.dUnit);
  const [eff, setEff] = useState(start.eff);
  const [eUnit, setEUnit] = useState<EfficiencyUnit>(start.eUnit);
  const [price, setPrice] = useState(start.price);
  const [pUnit, setPUnit] = useState<PriceUnit>(start.pUnit);

  const d = num(distance), e = num(eff), p = num(price), people=num(travellers);
  let error = '';
  if (people===null || !Number.isInteger(people) || people<1 || people>1e6) error=s('merchant.quantityError');
  else if (d !== null && d <= 0) error = s('error.distance');
  else if (e !== null && e <= 0) error = s('error.economy');
  else if (p !== null && p < 0) error = s('error.price');
  const r = d !== null && e !== null && p !== null && !error
    ? fuelTrip({ distance: d*(roundTrip?2:1), distanceUnit: dUnit, efficiency: e, efficiencyUnit: eUnit, price: p, priceUnit: pUnit })
    : null;

  return (
    <div className="calc-grid">
      <Card title={s('tripDetails')}>
        <div className="controls">
          <label className="field"><span>{s('forex.currency')}</span><select value={currency} onChange={event=>setCurrency(event.target.value)}><option value="">{s('loan.currencyDefault')}</option>{ACCOUNT_CURRENCIES.map(code=><option key={code}>{code}</option>)}</select></label>
          <label className="check"><input type="checkbox" checked={roundTrip} onChange={event=>setRoundTrip(event.target.checked)}/>{s('everyday.roundTrip')}</label>
          <Field label={s('everyday.travellers')} value={travellers} onChange={setTravellers}/>
          <Field label={s('distance')} value={distance} onChange={setDistance} />
          <label className="field">
            <span>{s('distanceUnit')}</span>
            <select value={dUnit} onChange={(ev) => setDUnit(ev.target.value as DistanceUnit)}>
              <option value="km">{s('unit.km')}</option>
              <option value="mi">{s('unit.mi')}</option>
            </select>
          </label>
          <Field label={s('economy')} value={eff} onChange={setEff} />
          <label className="field">
            <span>{s('economyUnit')}</span>
            <select value={eUnit} onChange={(ev) => setEUnit(ev.target.value as EfficiencyUnit)}>
              <option value="l100">{s('eff.l100')}</option>
              <option value="kml">{s('eff.kml')}</option>
              <option value="mpgus">{s('eff.mpgus')}</option>
              <option value="mpguk">{s('eff.mpguk')}</option>
            </select>
          </label>
          <Field label={s('price')} value={price} onChange={setPrice} />
          <label className="field">
            <span>{s('priceUnit')}</span>
            <select value={pUnit} onChange={(ev) => setPUnit(ev.target.value as PriceUnit)}>
              <option value="l">{s('priceUnit.l')}</option>
              <option value="usgal">{s('priceUnit.usgal')}</option>
              <option value="ukgal">{s('priceUnit.ukgal')}</option>
            </select>
          </label>
        </div>
        {error && <p className="error" role="status">{error}</p>}
      </Card>
      <Card title={s('tripCost')}>
        {r ? (
          <dl className="result-list" aria-live="polite" aria-atomic="true">
            <div><dt>{s('fuelNeeded')}</dt><dd data-testid="fuel-litres">{s('litres', { n: r.litres.toLocaleString('en-US') })}</dd></div>
            <div><dt>{s('totalCost')}</dt><dd data-testid="fuel-cost"><strong>{formatMoney(r.cost)}</strong></dd></div>
            <div><dt>{s('everyday.perTraveller')}</dt><dd>{formatMoney(r.cost/(people??1))}</dd></div>
            <div><dt>{dUnit === 'km' ? s('costPerKm') : s('costPerMile')}</dt><dd data-testid="fuel-per">{formatMoney(r.costPerDistance)}</dd></div>
          </dl>
        ) : (
          <p className="muted">{s('enterAll')}</p>
        )}
        <p className="muted note">{s('note')}</p>
      </Card>
    </div>
  );
}
