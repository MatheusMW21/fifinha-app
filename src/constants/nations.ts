export interface FlagShape {
  direction: 'row' | 'column'
  stripes: { color: string; flex: number }[]
  // Nordic/St George style cross; x is where the vertical bar sits (0–1)
  cross?: { color: string; x: number }
}

interface Nation {
  name: string
  flag?: FlagShape
}

// Keys match the `nation` field of the teams data. Flags too complex for
// stripes (Brazil, Greece, South Africa) are left out on purpose.
const NATIONS: Record<string, Nation> = {
  England: {
    name: 'Inglaterra',
    flag: {
      direction: 'row',
      stripes: [{ color: '#FFFFFF', flex: 1 }],
      cross: { color: '#CE1124', x: 0.5 },
    },
  },
  Spain: {
    name: 'Espanha',
    flag: {
      direction: 'column',
      stripes: [
        { color: '#AA151B', flex: 1 },
        { color: '#F1BF00', flex: 2 },
        { color: '#AA151B', flex: 1 },
      ],
    },
  },
  Germany: {
    name: 'Alemanha',
    flag: {
      direction: 'column',
      stripes: [
        { color: '#000000', flex: 1 },
        { color: '#DD0000', flex: 1 },
        { color: '#FFCE00', flex: 1 },
      ],
    },
  },
  Italy: {
    name: 'Itália',
    flag: {
      direction: 'row',
      stripes: [
        { color: '#009246', flex: 1 },
        { color: '#FFFFFF', flex: 1 },
        { color: '#CE2B37', flex: 1 },
      ],
    },
  },
  France: {
    name: 'França',
    flag: {
      direction: 'row',
      stripes: [
        { color: '#0055A4', flex: 1 },
        { color: '#FFFFFF', flex: 1 },
        { color: '#EF4135', flex: 1 },
      ],
    },
  },
  Portugal: {
    name: 'Portugal',
    flag: {
      direction: 'row',
      stripes: [
        { color: '#046A38', flex: 2 },
        { color: '#DA291C', flex: 3 },
      ],
    },
  },
  Argentina: {
    name: 'Argentina',
    flag: {
      direction: 'column',
      stripes: [
        { color: '#74ACDF', flex: 1 },
        { color: '#FFFFFF', flex: 1 },
        { color: '#74ACDF', flex: 1 },
      ],
    },
  },
  Monaco: {
    name: 'Mônaco',
    flag: {
      direction: 'column',
      stripes: [
        { color: '#CE1126', flex: 1 },
        { color: '#FFFFFF', flex: 1 },
      ],
    },
  },
  Ukraine: {
    name: 'Ucrânia',
    flag: {
      direction: 'column',
      stripes: [
        { color: '#0057B7', flex: 1 },
        { color: '#FFD700', flex: 1 },
      ],
    },
  },
  Austria: {
    name: 'Áustria',
    flag: {
      direction: 'column',
      stripes: [
        { color: '#ED2939', flex: 1 },
        { color: '#FFFFFF', flex: 1 },
        { color: '#ED2939', flex: 1 },
      ],
    },
  },
  Denmark: {
    name: 'Dinamarca',
    flag: {
      direction: 'row',
      stripes: [{ color: '#C8102E', flex: 1 }],
      cross: { color: '#FFFFFF', x: 0.37 },
    },
  },
  Senegal: {
    name: 'Senegal',
    flag: {
      direction: 'row',
      stripes: [
        { color: '#00853F', flex: 1 },
        { color: '#FDEF42', flex: 1 },
        { color: '#E31B23', flex: 1 },
      ],
    },
  },
  Brazil: { name: 'Brasil' },
  Greece: { name: 'Grécia' },
  'South Africa': { name: 'África do Sul' },
}

export function getNation(nation: string): Nation {
  return NATIONS[nation] ?? { name: nation }
}
