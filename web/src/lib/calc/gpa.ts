import { round2 } from '../finance/money';

/** Common US 4.0 scale. */
export const GRADE_POINTS: Record<string, number> = {
  'A+': 4, A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, 'D+': 1.3, D: 1, 'D-': 0.7, F: 0,
};
export const GRADES = Object.keys(GRADE_POINTS);

export type Course = { grade: string; credits: number };

/** Weighted average of grade points. Returns null when there are no credits to count. */
export function gpa(courses: Course[]): { gpa: number; credits: number; points: number } | null {
  let credits = 0, points = 0;
  for (const c of courses) {
    const gp = GRADE_POINTS[c.grade];
    if (gp === undefined || !(c.credits > 0)) continue;
    credits += c.credits;
    points += gp * c.credits;
  }
  if (credits === 0) return null;
  return { gpa: Math.round((points / credits + Number.EPSILON) * 100) / 100, credits, points: round2(points) };
}

/** New GPA after more credits are added to an existing record. */
export function combinedGpa(currentGpa: number, currentCredits: number, newCourses: Course[]): number | null {
  const n = gpa(newCourses);
  if (!n || !(currentCredits >= 0) || currentGpa < 0) return null;
  const total = currentCredits + n.credits;
  return Math.round(((currentGpa * currentCredits + n.points) / total + Number.EPSILON) * 100) / 100;
}

/** The score needed on the final exam to reach a target overall grade. All values are percentages. */
export function neededOnFinal(currentGrade: number, targetGrade: number, finalWeight: number): number | null {
  if (!(finalWeight > 0 && finalWeight <= 100)) return null;
  const w = finalWeight / 100;
  return Math.round(((targetGrade - currentGrade * (1 - w)) / w + Number.EPSILON) * 100) / 100;
}
