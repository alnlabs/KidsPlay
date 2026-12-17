import {
  BLACK_KEY_INDICES,
  isBlackKey,
  NOTE_FREQUENCIES,
  NOTE_NAMES,
  WHITE_KEY_INDICES,
} from "../audio/notes";
import { audioEngine } from "../audio/engine";
import type { SoundCategory } from "../audio/categories";

const DRUM_LABELS = [
  "Kick",
  "Snare",
  "Hat",
  "Open",
  "Tom L",
  "Tom M",
  "Tom H",
  "Clap",
  "Rim",
  "Bell",
  "Shake",
  "Wood",
  "Crash",
];

const ANIMAL_LABELS = [
  "Cat",
  "Dog",
  "Bird",
  "Cow",
  "Frog",
  "Duck",
  "Lion",
  "Horse",
  "Owl",
  "Goat",
  "Mouse",
  "Wolf",
  "Elephant",
];

export class KeyboardView {
  readonly root: HTMLElement;
  private keys = new Map<number, HTMLButtonElement>();
  private pointers = new Map<number, number>(); // pointerId -> keyIndex
  private category: SoundCategory;

  constructor(category: SoundCategory) {
    this.category = category;
    this.root = document.createElement("section");
    this.root.className = "keyboard";
    this.root.setAttribute("aria-label", "Playable keys");
    this.render();
    this.bind();
  }

  setCategory(category: SoundCategory): void {
    this.category = category;
    this.root.style.setProperty("--key-accent", category.accent);
    this.root.style.setProperty("--key-accent-soft", category.accentSoft);
    this.root.dataset.category = category.id;
    this.updateLabels();
  }

  private render(): void {
    this.root.innerHTML = "";
    this.keys.clear();

    const whiteRow = document.createElement("div");
    whiteRow.className = "keyboard__whites";

    const blackRow = document.createElement("div");
    blackRow.className = "keyboard__blacks";

    WHITE_KEY_INDICES.forEach((index, whitePos) => {
      const key = this.makeKey(index, false);
      whiteRow.appendChild(key);

      // Place black keys relative to white key gaps
      if (whitePos < WHITE_KEY_INDICES.length - 1) {
        const nextWhite = WHITE_KEY_INDICES[whitePos + 1];
        const blackIndex = NOTE_FREQUENCIES.findIndex(
          (_, i) => isBlackKey(i) && i > index && i < nextWhite,
        );
        if (blackIndex !== -1) {
          const black = this.makeKey(blackIndex, true);
          // Position over the gap between this white and next
          black.style.left = `calc(${((whitePos + 1) / WHITE_KEY_INDICES.length) * 100}% - var(--black-half))`;
          blackRow.appendChild(black);
        }
      }
    });

    // Ensure all black keys exist (makeKey registers them)
    void BLACK_KEY_INDICES;

    this.root.append(whiteRow, blackRow);
    this.setCategory(this.category);
  }

  private makeKey(index: number, black: boolean): HTMLButtonElement {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = black ? "key key--black" : "key key--white";
    btn.dataset.index = String(index);
    btn.setAttribute("aria-label", this.labelFor(index));

    const label = document.createElement("span");
    label.className = "key__label";
    label.textContent = this.labelFor(index);
    btn.appendChild(label);

    this.keys.set(index, btn);
    return btn;
  }

  private labelFor(index: number): string {
    if (this.category.id === "drums") return DRUM_LABELS[index] ?? NOTE_NAMES[index];
    if (this.category.id === "animals") return ANIMAL_LABELS[index] ?? NOTE_NAMES[index];
    return NOTE_NAMES[index];
  }

  private updateLabels(): void {
    for (const [index, btn] of this.keys) {
      const text = this.labelFor(index);
      btn.setAttribute("aria-label", text);
      const span = btn.querySelector(".key__label");
      if (span) span.textContent = text;
    }
  }

  private bind(): void {
    this.root.addEventListener("pointerdown", (e) => this.onPointerDown(e));
    this.root.addEventListener("pointerup", (e) => this.onPointerUp(e));
    this.root.addEventListener("pointercancel", (e) => this.onPointerUp(e));
    this.root.addEventListener("pointerleave", (e) => {
      // Only release if the pointer left the whole keyboard while down
      if (e.target === this.root) this.onPointerUp(e);
    });
    this.root.addEventListener("pointermove", (e) => this.onPointerMove(e));
    this.root.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  private onPointerDown(e: PointerEvent): void {
    const key = (e.target as HTMLElement).closest(".key") as HTMLButtonElement | null;
    if (!key) return;
    e.preventDefault();
    key.setPointerCapture(e.pointerId);
    const index = Number(key.dataset.index);
    this.pointers.set(e.pointerId, index);
    this.press(index);
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.pointers.has(e.pointerId)) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const key = el?.closest?.(".key") as HTMLButtonElement | null;
    if (!key) return;
    const index = Number(key.dataset.index);
    const prev = this.pointers.get(e.pointerId);
    if (prev === index) return;
    if (prev != null) this.release(prev);
    this.pointers.set(e.pointerId, index);
    this.press(index);
  }

  private onPointerUp(e: PointerEvent): void {
    const index = this.pointers.get(e.pointerId);
    if (index == null) return;
    this.pointers.delete(e.pointerId);
    this.release(index);
  }

  private press(index: number): void {
    const btn = this.keys.get(index);
    if (!btn || btn.classList.contains("is-active")) return;
    btn.classList.add("is-active");
    void audioEngine.resume();
    audioEngine.noteOn(index, NOTE_FREQUENCIES[index]);
  }

  private release(index: number): void {
    const btn = this.keys.get(index);
    btn?.classList.remove("is-active");
    audioEngine.noteOff(index);
  }
}
