// Club prefixes that would turn every code into "F…" or "C…"
const IGNORED = new Set([
  'FC',
  'CF',
  'AC',
  'AS',
  'SC',
  'SL',
  'SV',
  'CD',
  'RC',
  'UD',
  'OGC',
  'AFC',
  'SSC',
  'VFL',
  'VFB',
  '1.',
])
const MINOR = new Set(['DE', 'DA', 'DO', 'DEL', 'DI', 'LA', 'LE'])

// Short code shown inside the crest: "Real Madrid" → "RM", "Arsenal" → "ARS"
export function teamCode(name: string): string {
  const words = name
    .toUpperCase()
    .split(/\s+/)
    .filter((word) => word && !IGNORED.has(word) && !MINOR.has(word))

  if (words.length === 0) return name.slice(0, 3).toUpperCase()
  if (words.length === 1) return words[0].slice(0, 3)
  return words
    .slice(0, 3)
    .map((word) => word[0])
    .join('')
}
