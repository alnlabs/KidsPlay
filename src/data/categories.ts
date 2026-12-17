export type CategoryId =
  | 'piano'
  | 'xylophone'
  | 'animals'
  | 'bells'
  | 'space'
  | 'drums'

export type KeyDef = {
  id: string
  label: string
  /** MIDI-ish note number used for pitched instruments (C4 = 60) */
  midi: number
  /** Accent color for the key face */
  color: string
  /** Optional short caption shown on animal / drum keys */
  caption?: string
}

export type Category = {
  id: CategoryId
  name: string
  blurb: string
  accent: string
  keys: KeyDef[]
}

const PIANO_COLORS = [
  '#F97316',
  '#FBBF24',
  '#34D399',
  '#38BDF8',
  '#FB7185',
  '#A3E635',
  '#F472B6',
  '#2DD4BF',
]

function pitchedKeys(startMidi: number, count: number, labels?: string[]): KeyDef[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `n${startMidi + i}`,
    label: labels?.[i] ?? String(i + 1),
    midi: startMidi + i,
    color: PIANO_COLORS[i % PIANO_COLORS.length],
  }))
}

export const CATEGORIES: Category[] = [
  {
    id: 'piano',
    name: 'Piano',
    blurb: 'Soft classic keys',
    accent: '#0F766E',
    keys: pitchedKeys(60, 8, ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti', 'Do']),
  },
  {
    id: 'xylophone',
    name: 'Xylo',
    blurb: 'Bright wooden bars',
    accent: '#CA8A04',
    keys: pitchedKeys(67, 8, ['1', '2', '3', '4', '5', '6', '7', '8']),
  },
  {
    id: 'animals',
    name: 'Animals',
    blurb: 'Silly creature sounds',
    accent: '#B45309',
    keys: [
      { id: 'cat', label: 'Cat', midi: 64, color: '#FB7185', caption: 'Meow' },
      { id: 'dog', label: 'Dog', midi: 55, color: '#FBBF24', caption: 'Woof' },
      { id: 'bird', label: 'Bird', midi: 76, color: '#38BDF8', caption: 'Chirp' },
      { id: 'cow', label: 'Cow', midi: 48, color: '#A3E635', caption: 'Moo' },
      { id: 'frog', label: 'Frog', midi: 52, color: '#34D399', caption: 'Ribbit' },
      { id: 'duck', label: 'Duck', midi: 60, color: '#F97316', caption: 'Quack' },
      { id: 'lion', label: 'Lion', midi: 40, color: '#F59E0B', caption: 'Roar' },
      { id: 'elephant', label: 'Ellie', midi: 36, color: '#94A3B8', caption: 'Trumpet' },
    ],
  },
  {
    id: 'bells',
    name: 'Bells',
    blurb: 'Shimmering chimes',
    accent: '#0369A1',
    keys: pitchedKeys(72, 8, ['Ding', 'Dong', 'Ting', 'Tong', 'Ring', 'Clang', 'Chime', 'Ping']),
  },
  {
    id: 'space',
    name: 'Space',
    blurb: 'Whooshy synth stars',
    accent: '#0E7490',
    keys: pitchedKeys(48, 8, ['Neb', 'Orb', 'Zap', 'Glow', 'Drift', 'Pulse', 'Beam', 'Nova']),
  },
  {
    id: 'drums',
    name: 'Drums',
    blurb: 'Big beat pads',
    accent: '#BE123C',
    keys: [
      { id: 'kick', label: 'Kick', midi: 36, color: '#F97316', caption: 'Boom' },
      { id: 'snare', label: 'Snare', midi: 38, color: '#FB7185', caption: 'Crack' },
      { id: 'hat', label: 'Hat', midi: 42, color: '#FBBF24', caption: 'Tick' },
      { id: 'tom', label: 'Tom', midi: 45, color: '#34D399', caption: 'Thud' },
      { id: 'clap', label: 'Clap', midi: 39, color: '#38BDF8', caption: 'Slap' },
      { id: 'rim', label: 'Rim', midi: 37, color: '#A3E635', caption: 'Click' },
      { id: 'crash', label: 'Crash', midi: 49, color: '#F472B6', caption: 'Splash' },
      { id: 'cowbell', label: 'Bell', midi: 56, color: '#2DD4BF', caption: 'Clank' },
    ],
  },
]

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]
}
