const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion'];

function below1000(n: number, british: boolean): string {
  const parts: string[] = [];
  const h = Math.floor(n / 100), r = n % 100;
  if (h) parts.push(`${ONES[h]} hundred`);
  if (r) {
    const t = r < 20 ? ONES[r] : TENS[Math.floor(r / 10)] + (r % 10 ? `-${ONES[r % 10]}` : '');
    parts.push(h && british ? `and ${t}` : t);
  }
  return parts.join(' ');
}

/** Whole number (digits only, no sign) to words. Up to 999 quadrillion. */
function whole(digits: string, british: boolean): string {
  const n = digits.replace(/^0+(?=\d)/, '');
  if (n === '0') return 'zero';
  const groups: number[] = [];
  for (let end = n.length; end > 0; end -= 3) groups.push(Number(n.slice(Math.max(0, end - 3), end)));
  const out: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    if (!groups[i]) continue;
    let text = below1000(groups[i], british);
    if (SCALES[i]) text += ` ${SCALES[i]}`;
    // British style says "one thousand and five" when the last group is under 100.
    if (british && i === 0 && out.length && groups[0] < 100) text = `and ${text}`;
    out.push(text);
  }
  return out.join(' ');
}

const LIMIT = 'This tool goes up to 999 quadrillion (18 digits).';
export type WordsResult = { ok: true; words: string } | { ok: false; error: string };

export function numberToWords(input: string, opts: { british?: boolean } = {}): WordsResult {
  const s = input.trim().replace(/[,\s]/g, '');
  if (!s) return { ok: false, error: 'Type a number to see it in words.' };
  const m = /^(-)?(\d+)(?:\.(\d+))?$/.exec(s);
  if (!m) return { ok: false, error: 'Use digits only, with an optional minus sign and decimal point.' };
  if (m[2].replace(/^0+/, '').length > 18) return { ok: false, error: LIMIT };
  if ((m[3] ?? '').length > 15) return { ok: false, error: 'Use at most 15 digits after the decimal point.' };
  let words = whole(m[2], !!opts.british);
  if (m[3]) words += ` point ${[...m[3]].map((d) => ONES[Number(d)]).join(' ')}`;
  const zero = /^0*$/.test(m[2]) && /^0*$/.test(m[3] ?? '');
  return { ok: true, words: (m[1] && !zero ? 'minus ' : '') + words };
}

/** Cheque style: 1234.5 becomes "one thousand two hundred thirty-four dollars and fifty cents". */
export function amountToWords(input: string, currency: { major: string; minor: string; majors: string; minors: string }, opts: { british?: boolean } = {}): WordsResult {
  const s = input.trim().replace(/[,\s]/g, '');
  if (!s) return { ok: false, error: 'Type an amount to see it in words.' };
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) return { ok: false, error: 'Use digits with at most two decimal places, and no minus sign.' };
  if (m[1].replace(/^0+/, '').length > 18) return { ok: false, error: LIMIT };
  const major = whole(m[1], !!opts.british);
  const cents = Number((m[2] ?? '0').padEnd(2, '0'));
  const majorUnit = Number(m[1]) === 1 ? currency.major : currency.majors;
  let words = `${major} ${majorUnit}`;
  if (cents) words += ` and ${whole(String(cents), false)} ${cents === 1 ? currency.minor : currency.minors}`;
  return { ok: true, words };
}

export const CURRENCIES = {
  USD: { major: 'dollar', majors: 'dollars', minor: 'cent', minors: 'cents' },
  GBP: { major: 'pound', majors: 'pounds', minor: 'penny', minors: 'pence' },
  EUR: { major: 'euro', majors: 'euros', minor: 'cent', minors: 'cents' },
} as const;
