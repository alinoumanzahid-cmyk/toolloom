import { describe, it, expect } from 'vitest';
import { bmi, bmiImperial } from '@/lib/calc/health';
import { compound } from '@/lib/finance/compound';
import { roas } from '@/lib/finance/roas';
import { salary, takeHome } from '@/lib/finance/salary';

describe('bmi', () => {
  it('category boundaries are 18.5, 25 and 30', () => {
    expect(bmi(74, 200).category).toBe('Normal weight');
    expect(bmi(73.9, 200).category).toBe('Underweight');
    expect(bmi(100, 200).category).toBe('Overweight');
    expect(bmi(120, 200).category).toBe('Obese');
  });
  it('category uses the unrounded value', () => {
    // 24.96 rounds to 25.0 but is still normal weight
    const r = bmiImperial(150, 65);
    expect(r.bmi).toBe(25);
    expect(r.category).toBe('Normal weight');
  });
  it('imperial matches metric', () => {
    expect(bmiImperial(220.462262185, 70.8661417323).bmi).toBe(bmi(100, 180).bmi);
  });
  it('weight range gives a BMI inside the normal band', () => {
    const r = bmi(70, 175);
    expect(bmi(r.minKg, 175).bmi).toBeGreaterThanOrEqual(18.4);
    expect(bmi(r.maxKg, 175).bmi).toBeLessThanOrEqual(24.9);
  });
});

describe('compound interest', () => {
  it('matches the closed form with no deposits', () => {
    const r = compound(1000, 5, 10, 12, 0);
    expect(r.final).toBeCloseTo(1000 * Math.pow(1 + 0.05 / 12, 120), 2);
    expect(compound(10000, 7, 20, 1, 0).final).toBeCloseTo(10000 * Math.pow(1.07, 20), 2);
  });
  it('zero interest is just the deposits', () => {
    const r = compound(1000, 0, 5, 12, 100);
    expect(r.final).toBe(7000);
    expect(r.interest).toBe(0);
  });
  it('splits balance into money put in and interest', () => {
    const r = compound(5000, 4.5, 5, 4, 100);
    expect(r.contributed).toBe(11000);
    expect(r.interest).toBeCloseTo(r.final - r.contributed, 2);
  });
  it('part-year terms add a final row', () => {
    const r = compound(1000, 6, 2.5, 12, 0);
    expect(r.yearly).toHaveLength(3);
    expect(r.yearly[2]).toBe(r.final);
  });
});

describe('roas', () => {
  it('break even means no profit', () => {
    const r = roas(2000, 5000, 40);
    expect(r.breakEven).toBe(2.5);
    expect(r.profit).toBe(0);
    expect(roas(2000, 2500, 40).profit).toBe(-1000);
  });
  it('no revenue has no ACOS and a ROAS of zero', () => {
    const r = roas(100, 0, 50);
    expect(r.roas).toBe(0);
    expect(r.acos).toBeNull();
    expect(r.profit).toBe(-100);
  });
  it('margin is optional', () => {
    const r = roas(500, 500, null);
    expect(r).toMatchObject({ roas: 1, returnPercent: 100, acos: 100, breakEven: null, profit: null });
  });
});

describe('salary', () => {
  it('every starting period gives the same yearly pay', () => {
    const y = salary(52000, 'year', 40, 5, 52);
    for (const [amount, period] of [[25, 'hour'], [200, 'day'], [1000, 'week'], [2000, 'fortnight']] as const) {
      expect(salary(amount, period, 40, 5, 52).yearly).toBe(y.yearly);
    }
    expect(y.monthly).toBe(4333.33);
  });
  it('uses the schedule given', () => {
    expect(salary(20, 'hour', 20, 4, 48).yearly).toBe(19200);
    expect(salary(20, 'hour', 20, 4, 48).daily).toBe(100);
  });
  it('take-home subtracts tax, percentage and fixed deductions', () => {
    expect(takeHome(60000, 20, 5, 0)).toEqual({ tax: 12000, deductions: 3000, net: 45000, monthly: 3750, weekly: 865.38 });
    expect(takeHome(30000, 0, 0, 0).net).toBe(30000);
    expect(takeHome(45000, 15.5, 3, 1200).deductions).toBe(2550);
  });
});
