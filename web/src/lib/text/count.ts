export type TextStats = {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingMinutes: number;
  speakingMinutes: number;
};

const READ_WPM = 200;
const SPEAK_WPM = 130;

export function countText(text: string): TextStats {
  const words = text.split(/\s+/).filter(Boolean).length;
  // Array.from counts code points, so an emoji is one character.
  const characters = Array.from(text).length;
  const charactersNoSpaces = Array.from(text.replace(/\s/g, '')).length;
  const sentences = text.split(/[.!?]+(?:\s+|$)/).filter((s) => s.trim().length > 0).length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;
  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingMinutes: Math.ceil(words / READ_WPM),
    speakingMinutes: Math.ceil(words / SPEAK_WPM),
  };
}

export function formatMinutes(m: number): string {
  if (m <= 0) return '0 min';
  return m === 1 ? 'under 1 min' : `${m} min`;
}
