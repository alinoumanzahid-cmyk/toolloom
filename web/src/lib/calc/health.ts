export const LB_TO_KG = 0.45359237;
export const IN_TO_CM = 2.54;
const round1 = (n: number): number => Math.floor(n * 10 + 0.5) / 10;

export type BmiResult = { bmi: number; category: string; minKg: number; maxKg: number };

/** Adult BMI (WHO categories) and the weight range for BMI 18.5 to 24.9 at this height. */
export function bmi(kg: number, cm: number): BmiResult {
  const h = cm / 100;
  const b = kg / (h * h);
  const category = b < 18.5 ? 'Underweight' : b < 25 ? 'Normal weight' : b < 30 ? 'Overweight' : 'Obese';
  return { bmi: round1(b), category, minKg: round1(18.5 * h * h), maxKg: round1(24.9 * h * h) };
}

export const bmiImperial = (pounds: number, inches: number): BmiResult => bmi(pounds * LB_TO_KG, inches * IN_TO_CM);
