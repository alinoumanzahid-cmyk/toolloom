export type CharStats = {
  characters: number;
  charactersNoSpaces: number;
  letters: number;
  digits: number;
  spaces: number;
  punctuation: number;
  lines: number;
};

const count = (text: string, re: RegExp): number => (text.match(re) ?? []).length;

/** Counts Unicode code points, so an emoji or an accented letter is one character. */
export function charStats(text: string): CharStats {
  return {
    characters: Array.from(text).length,
    charactersNoSpaces: Array.from(text.replace(/\s/g, '')).length,
    letters: count(text, /\p{L}/gu),
    digits: count(text, /\p{Nd}/gu),
    spaces: count(text, /[^\S\r\n]/g),
    punctuation: count(text, /\p{P}/gu),
    lines: text === '' ? 0 : text.replace(/\r\n/g, '\n').split('\n').length,
  };
}

export const LIMIT_PRESETS: { id: string; label: string; limit: number }[] = [
  { id: 'post', label: 'Short post (280)', limit: 280 },
  { id: 'sms', label: 'Text message (160)', limit: 160 },
  { id: 'title', label: 'Meta title (60)', limit: 60 },
  { id: 'description', label: 'Meta description (160)', limit: 160 },
  { id: 'caption', label: 'Photo caption (2,200)', limit: 2200 },
];

export function limitStatus(length: number, limit: number): { remaining: number; over: boolean } {
  return { remaining: limit - length, over: length > limit };
}
