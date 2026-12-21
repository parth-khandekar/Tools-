export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
  topKeywords: Array<{ word: string; count: number }>;
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'that',
  'this',
  'with',
  'from',
  'are',
  'was',
  'were',
  'have',
  'has',
  'had',
  'not',
  'but',
  'you',
  'your',
  'into',
  'about',
  'they',
  'their',
  'will',
  'would',
  'can',
  'could',
  'should',
]);

export function analyzeText(input: string): TextStats {
  const characters = input.length;
  const charactersNoSpaces = input.replace(/\s/g, '').length;

  const trimmed = input.trim();
  if (!trimmed) {
    return {
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      readingTimeMinutes: 0,
      speakingTimeMinutes: 0,
      topKeywords: [],
    };
  }

  const wordTokens = trimmed.split(/\s+/).filter(Boolean);
  const words = wordTokens.length;

  const sentenceMatches = trimmed.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0);
  const sentences = sentenceMatches.length;

  const paragraphs = trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;

  const readingTimeMinutes = words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0;
  const speakingTimeMinutes = words > 0 ? Math.max(1, Math.ceil(words / 130)) : 0;

  const freq = new Map<string, number>();
  for (const raw of wordTokens) {
    const clean = raw.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
    if (clean.length < 3 || STOP_WORDS.has(clean)) continue;
    freq.set(clean, (freq.get(clean) ?? 0) + 1);
  }

  const topKeywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTimeMinutes,
    speakingTimeMinutes,
    topKeywords,
  };
}

export function transformTextCase(
  input: string,
  mode: 'upper' | 'lower' | 'title' | 'clean-spaces',
): string {
  switch (mode) {
    case 'upper':
      return input.toUpperCase();
    case 'lower':
      return input.toLowerCase();
    case 'title':
      return input.replace(/\b([a-zA-Z])([a-zA-Z']*)/g, (_m, first: string, rest: string) => {
        return first.toUpperCase() + rest.toLowerCase();
      });
    case 'clean-spaces':
      return input
        .split('\n')
        .map((line) => line.trim().replace(/\s+/g, ' '))
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
  }
}
