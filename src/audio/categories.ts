export type SoundCategoryId =
  | "piano"
  | "xylophone"
  | "animals"
  | "bells"
  | "space"
  | "drums";

export type SoundCategory = {
  id: SoundCategoryId;
  label: string;
  blurb: string;
  /** Accent used on keys / switcher */
  accent: string;
  accentSoft: string;
};

export const SOUND_CATEGORIES: SoundCategory[] = [
  {
    id: "piano",
    label: "Piano",
    blurb: "Warm",
    accent: "#f4d35e",
    accentSoft: "rgba(244, 211, 94, 0.28)",
  },
  {
    id: "xylophone",
    label: "Xylo",
    blurb: "Bright",
    accent: "#2dd4bf",
    accentSoft: "rgba(45, 212, 191, 0.28)",
  },
  {
    id: "animals",
    label: "Animals",
    blurb: "Wild",
    accent: "#ff6b4a",
    accentSoft: "rgba(255, 107, 74, 0.28)",
  },
  {
    id: "bells",
    label: "Bells",
    blurb: "Chimes",
    accent: "#7dd3fc",
    accentSoft: "rgba(125, 211, 252, 0.28)",
  },
  {
    id: "space",
    label: "Space",
    blurb: "Cosmic",
    accent: "#a3e635",
    accentSoft: "rgba(163, 230, 53, 0.28)",
  },
  {
    id: "drums",
    label: "Drums",
    blurb: "Beats",
    accent: "#fb7185",
    accentSoft: "rgba(251, 113, 133, 0.28)",
  },
];

export function getCategory(id: SoundCategoryId): SoundCategory {
  return SOUND_CATEGORIES.find((c) => c.id === id) ?? SOUND_CATEGORIES[0];
}
