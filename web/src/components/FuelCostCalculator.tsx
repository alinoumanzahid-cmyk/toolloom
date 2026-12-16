'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/finance/money';
import { fuelTrip, type DistanceUnit, type EfficiencyUnit, type PriceUnit } from '@/lib/units/fuel';
import { Card, Field, num } from './CalcParts';

export function FuelCostCalculator() {
  const [distance, setDistance] = useState('300');
  const [dUnit, setDUnit] = useState<DistanceUnit>('km');
  const [eff, setEff] = useState('7');
  const [eUnit, setEUnit] = useState<EfficiencyUnit>('l100');
  const [price, setPrice] = useState('1.60');
  const [pUnit, setPUnit] = useState<PriceUnit>('l');

  const d = num(distance), e = num(eff), p = num(price);
  let error = '';
  if (d !== null && d <= 0) error = 'The distance must be above zero.';
  else if (e !== null && e <= 0) error = 'The fuel economy must be above zero.';
  else if (p !== null && p < 0) error = 'The fuel price cannot be negative.';
  const r = d !== null && e !== null && p !== null && !error
    ? fuelTrip({ distance: d, distanceUnit: dUnit, efficiency: e, efficiencyUnit: eUnit, price: p, priceUnit: pUnit })
    : null;

  return (
    <div className="calc-grid">
      <Card title="Trip details">
        <div className="controls">
          <Field label="Distance" value={distance} onChange={setDistance} />
          <label className="field">
            <span>Distance unit</span>
            <select value={dUnit} onChange={(ev) => setDUnit(ev.target.value as DistanceUnit)}>
              <option value="km">Kilometres</option>
              <option value="mi">Miles</option>
            </select>
          </label>
          <Field label="Fuel economy" value={eff} onChange={setEff} />
          <label className="field">
            <span>Economy unit</span>
            <select value={eUnit} onChange={(ev) => setEUnit(ev.target.value as EfficiencyUnit)}>
              <option value="l100">Litres per 100 km</option>
              <option value="kml">Kilometres per litre</option>
              <option value="mpgus">Miles per US gallon</option>
              <option value="mpguk">Miles per UK gallon</option>
            </select>
          </label>
          <Field label="Fuel price" value={price} onChange={setPrice} />
          <label className="field">
            <span>Price unit</span>
            <select value={pUnit} onChange={(ev) => setPUnit(ev.target.value as PriceUnit)}>
              <option value="l">Per litre</option>
              <option value="usgal">Per US gallon</option>
              <option value="ukgal">Per UK gallon</option>
            </select>
          </label>
        </div>
        {error && <p className="error" role="status">{error}</p>}
      </Card>
      <Card title="Trip cost">
        {r ? (
          <dl className="result-list" role="status" aria-live="polite">
            <div><dt>Fuel needed</dt><dd data-testid="fuel-litres">{r.litres.toLocaleString('en-US')} litres</dd></div>
            <div><dt>Total cost</dt><dd data-testid="fuel-cost"><strong>{formatMoney(r.cost)}</strong></dd></div>
            <div><dt>Cost per {dUnit === 'km' ? 'kilometre' : 'mile'}</dt><dd data-testid="fuel-per">{formatMoney(r.costPerDistance)}</dd></div>
          </dl>
        ) : (
          <p className="muted">Enter the distance, fuel economy and fuel price.</p>
        )}
        <p className="muted note">An estimate. Real fuel use varies with speed, traffic and load.</p>
      </Card>
    </div>
  );
}
