/** C4–C5 chromatic scale (13 notes) — big kid-friendly span */
export const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
  "C",
] as const;

export const NOTE_FREQUENCIES = [
  261.63, 277.18, 293.66, 311.13, 329.63, 349.23, 369.99, 392.0, 415.3, 440.0,
  466.16, 493.88, 523.25,
] as const;

export function isBlackKey(index: number): boolean {
  return [1, 3, 6, 8, 10].includes(index);
}

export const WHITE_KEY_INDICES = NOTE_FREQUENCIES.map((_, i) => i).filter(
  (i) => !isBlackKey(i),
);

export const BLACK_KEY_INDICES = NOTE_FREQUENCIES.map((_, i) => i).filter(
  (i) => isBlackKey(i),
);
