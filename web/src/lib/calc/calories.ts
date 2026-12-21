// Mifflin-St Jeor equation, the one most used by dietitians for adults.
export type Sex = 'female' | 'male';
export const ACTIVITY = [
  { key: 'sedentary', label: 'Little or no exercise', factor: 1.2 },
  { key: 'light', label: 'Light exercise 1 to 3 days a week', factor: 1.375 },
  { key: 'moderate', label: 'Moderate exercise 3 to 5 days a week', factor: 1.55 },
  { key: 'active', label: 'Hard exercise 6 to 7 days a week', factor: 1.725 },
  { key: 'extra', label: 'Very hard exercise or a physical job', factor: 1.9 },
] as const;
export type Activity = (typeof ACTIVITY)[number]['key'];

export type CalorieInput = { sex: Sex; age: number; weightKg: number; heightCm: number; activity: Activity };

export function checkCalories(i: CalorieInput): string {
  if (!(i.age >= 15 && i.age <= 100)) return 'This calculator is for adults aged 15 to 100.';
  if (!(i.weightKg >= 30 && i.weightKg <= 400)) return 'Enter a weight between 30 and 400 kg (66 to 880 lb).';
  if (!(i.heightCm >= 120 && i.heightCm <= 250)) return 'Enter a height between 120 and 250 cm (4 ft to 8 ft 2 in).';
  return '';
}

export function calories(i: CalorieInput) {
  const bmr = 10 * i.weightKg + 6.25 * i.heightCm - 5 * i.age + (i.sex === 'male' ? 5 : -161);
  const factor = ACTIVITY.find((a) => a.key === i.activity)!.factor;
  const tdee = bmr * factor;
  const r = (n: number) => Math.round(n);
  return {
    bmr: r(bmr),
    maintain: r(tdee),
    loseSlow: r(tdee - 250),
    lose: r(tdee - 500),
    loseFast: r(tdee - 1000),
    gain: r(tdee + 500),
    /** Plans under this are generally not advised without medical supervision. */
    floor: i.sex === 'male' ? 1500 : 1200,
  };
}
