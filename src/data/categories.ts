export type CategoryId =
  | 'piano'
  | 'xylophone'
  | 'animals'
  | 'farm'
  | 'vehicles'
  | 'nature'
  | 'funny'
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
  /** Optional short caption shown on sample / drum keys */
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
    blurb: 'Real recorded critters',
    accent: '#B45309',
    keys: [
      { id: 'cat', label: 'Cat', midi: 64, color: '#FB7185', caption: 'Meow' },
      { id: 'dog', label: 'Dog', midi: 55, color: '#FBBF24', caption: 'Woof' },
      { id: 'bird', label: 'Bird', midi: 76, color: '#38BDF8', caption: 'Chirp' },
      { id: 'cow', label: 'Cow', midi: 48, color: '#A3E635', caption: 'Moo' },
      { id: 'frog', label: 'Frog', midi: 52, color: '#34D399', caption: 'Ribbit' },
      { id: 'duck', label: 'Duck', midi: 60, color: '#F97316', caption: 'Quack' },
      { id: 'lion', label: 'Lion', midi: 40, color: '#F59E0B', caption: 'Roar' },
      { id: 'horse', label: 'Horse', midi: 45, color: '#94A3B8', caption: 'Neigh' },
      { id: 'sheep', label: 'Sheep', midi: 50, color: '#E7E5E4', caption: 'Baa' },
      { id: 'bee', label: 'Bee', midi: 70, color: '#FACC15', caption: 'Buzz' },
      { id: 'monkey', label: 'Monkey', midi: 58, color: '#FB923C', caption: 'Ooh' },
      { id: 'rooster', label: 'Rooster', midi: 66, color: '#F43F5E', caption: 'Cock-a' },
    ],
  },
  {
    id: 'farm',
    name: 'Farm',
    blurb: 'Barn-yard noise makers',
    accent: '#A16207',
    keys: [
      { id: 'sheep', label: 'Sheep', midi: 50, color: '#E7E5E4', caption: 'Baa' },
      { id: 'goat', label: 'Goat', midi: 52, color: '#D6D3D1', caption: 'Bleat' },
      { id: 'rooster', label: 'Rooster', midi: 66, color: '#F43F5E', caption: 'Crow' },
      { id: 'pig', label: 'Pig', midi: 48, color: '#FDA4AF', caption: 'Oink' },
      { id: 'donkey', label: 'Donkey', midi: 42, color: '#A8A29E', caption: 'Hee-haw' },
      { id: 'chicken', label: 'Hen', midi: 62, color: '#FDE68A', caption: 'Cluck' },
      { id: 'wolf', label: 'Wolf', midi: 40, color: '#78716C', caption: 'Howl' },
      { id: 'owl', label: 'Owl', midi: 55, color: '#57534E', caption: 'Hoot' },
    ],
  },
  {
    id: 'vehicles',
    name: 'Vehicles',
    blurb: 'Horns, engines, and wheels',
    accent: '#1D4ED8',
    keys: [
      { id: 'horn', label: 'Car', midi: 60, color: '#60A5FA', caption: 'Honk' },
      { id: 'truck', label: 'Truck', midi: 48, color: '#F97316', caption: 'Horn' },
      { id: 'train', label: 'Train', midi: 72, color: '#FBBF24', caption: 'Toot' },
      { id: 'railhorn', label: 'Rail', midi: 50, color: '#94A3B8', caption: 'Horn' },
      { id: 'jet', label: 'Jet', midi: 70, color: '#38BDF8', caption: 'Whoosh' },
      { id: 'boat', label: 'Boat', midi: 45, color: '#2DD4BF', caption: 'Motor' },
      { id: 'atv', label: 'ATV', midi: 40, color: '#A3E635', caption: 'Vroom' },
      { id: 'start', label: 'Start', midi: 55, color: '#FB7185', caption: 'Ignite' },
    ],
  },
  {
    id: 'nature',
    name: 'Nature',
    blurb: 'Weather and wild outdoors',
    accent: '#047857',
    keys: [
      { id: 'rain', label: 'Rain', midi: 60, color: '#38BDF8', caption: 'Drip' },
      { id: 'thunder', label: 'Thunder', midi: 36, color: '#6366F1', caption: 'Boom' },
      { id: 'wind', label: 'Wind', midi: 55, color: '#94A3B8', caption: 'Whoosh' },
      { id: 'waves', label: 'Waves', midi: 48, color: '#0EA5E9', caption: 'Splash' },
      { id: 'fire', label: 'Fire', midi: 50, color: '#F97316', caption: 'Crack' },
      { id: 'leaves', label: 'Leaves', midi: 64, color: '#84CC16', caption: 'Rustle' },
      { id: 'cricket', label: 'Cricket', midi: 76, color: '#A3E635', caption: 'Chirp' },
      { id: 'river', label: 'River', midi: 52, color: '#22D3EE', caption: 'Flow' },
    ],
  },
  {
    id: 'funny',
    name: 'Funny',
    blurb: 'Giggles, boings, and pops',
    accent: '#DB2777',
    keys: [
      { id: 'boing', label: 'Boing', midi: 60, color: '#F472B6', caption: 'Spring' },
      { id: 'pop', label: 'Pop', midi: 72, color: '#FB7185', caption: 'Bubble' },
      { id: 'whoosh', label: 'Whoosh', midi: 55, color: '#A78BFA', caption: 'Swoosh' },
      { id: 'horn', label: 'Clown', midi: 65, color: '#FBBF24', caption: 'Honk' },
      { id: 'laugh', label: 'Laugh', midi: 58, color: '#34D399', caption: 'Ha-ha' },
      { id: 'splat', label: 'Splat', midi: 40, color: '#FB923C', caption: 'Squish' },
      { id: 'magic', label: 'Magic', midi: 76, color: '#C084FC', caption: 'Sparkle' },
      { id: 'whistle', label: 'Whistle', midi: 80, color: '#38BDF8', caption: 'Tweet' },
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

export function voiceId(category: CategoryId, keyId: string): string {
  return `${category}:${keyId}`
}
