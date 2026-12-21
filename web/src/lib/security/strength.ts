// A rough, honest strength estimate that runs on the device. It looks for the patterns attackers try first.
const COMMON = ['password', 'passw0rd', 'p@ssword', '123456', '12345678', '123456789', '1234567890', 'qwerty', 'qwertyuiop', 'abc123', 'letmein', 'welcome', 'admin', 'iloveyou', 'monkey', 'dragon', 'football', 'baseball', 'sunshine', 'princess', 'login', 'master', 'shadow', 'superman', 'trustno1', 'whatever', 'freedom', 'starwars', 'hello', 'secret', '111111', '000000', 'asdfgh', 'zxcvbn', '1q2w3e', 'changeme'];
const SEQUENCES = ['abcdefghijklmnopqrstuvwxyz', '0123456789', 'qwertyuiopasdfghjklzxcvbnm'];

export type Strength = {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Very weak' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  bits: number;
  crackTime: string;
  tips: string[];
  checks: { lower: boolean; upper: boolean; digit: boolean; symbol: boolean; length12: boolean };
};

function poolSize(pw: string): number {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
  return pool;
}

const hasSequence = (pw: string) => {
  const l = pw.toLowerCase();
  for (const seq of SEQUENCES) for (let i = 0; i + 4 <= seq.length; i++) {
    const part = seq.slice(i, i + 4);
    if (l.includes(part) || l.includes([...part].reverse().join(''))) return true;
  }
  return false;
};

const normalise = (pw: string) => pw.toLowerCase().replace(/0/g, 'o').replace(/[1!]/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[5$]/g, 's').replace(/7/g, 't');

export function formatTime(seconds: number): string {
  const n = (v: number) => Math.floor(v).toLocaleString('en-US');
  const plural = (v: number, unit: string) => `${n(v)} ${unit}${Math.floor(v) === 1 ? '' : 's'}`;
  if (seconds < 1) return 'less than a second';
  if (seconds < 60) return plural(seconds, 'second');
  if (seconds < 3600) return plural(seconds / 60, 'minute');
  if (seconds < 86_400) return plural(seconds / 3600, 'hour');
  if (seconds < 31_536_000) return plural(seconds / 86_400, 'day');
  const years = seconds / 31_536_000;
  if (years < 1000) return plural(years, 'year');
  if (years < 1e6) return `${n(years / 1000)} thousand years`;
  if (years < 1e9) return `${n(years / 1e6)} million years`;
  return 'over a billion years';
}

export function passwordStrength(pw: string): Strength | null {
  if (!pw) return null;
  const checks = { lower: /[a-z]/.test(pw), upper: /[A-Z]/.test(pw), digit: /\d/.test(pw), symbol: /[^A-Za-z0-9]/.test(pw), length12: pw.length >= 12 };
  const tips: string[] = [];
  const norm = normalise(pw);
  const common = COMMON.some((c) => norm === normalise(c) || (c.length >= 5 && norm.includes(normalise(c)) && pw.length < c.length + 6));
  const unique = new Set(pw).size;
  const repeated = pw.length >= 4 && unique <= Math.max(2, Math.floor(pw.length / 4));
  let bits = pw.length * Math.log2(Math.max(poolSize(pw), 2));
  // Predictable patterns count for far less than random characters.
  if (hasSequence(pw)) { bits *= 0.7; tips.push('Avoid runs such as abcd, 1234 or qwerty.'); }
  if (repeated) { bits = Math.min(bits, unique * 4 + 6); tips.push('Avoid repeating the same few characters.'); }
  if (/^[A-Za-z]+\d{1,4}[!@#$%^&*]?$/.test(pw)) { bits = Math.min(bits * 0.6, 34); tips.push('A word followed by numbers is easy to guess. Mix them through the password.'); }
  if (common) { bits = Math.min(bits, 12); tips.unshift('This is a very common password. Pick something unique.'); }
  if (pw.length < 12) tips.push('Use at least 12 characters. Length matters more than symbols.');
  if (!checks.upper || !checks.lower) tips.push('Mix upper and lower case letters.');
  if (!checks.digit) tips.push('Add some numbers.');
  if (!checks.symbol && pw.length < 16) tips.push('Adding a symbol or two helps.');
  bits = Math.round(bits * 10) / 10;
  const score = (bits < 28 ? 0 : bits < 36 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4) as Strength['score'];
  const labels: Strength['label'][] = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
  // An offline attacker with fast hardware: ten billion guesses a second, finding it on average halfway.
  const seconds = Math.pow(2, bits - 1) / 1e10;
  return { score, label: labels[score], bits, crackTime: formatTime(seconds), tips: tips.slice(0, 4), checks };
}
