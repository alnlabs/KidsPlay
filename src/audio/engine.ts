import type { SoundCategoryId } from "./categories";
import { playAnimal } from "./synths/animals";
import { playBells } from "./synths/bells";
import { playDrums } from "./synths/drums";
import { playPiano } from "./synths/piano";
import { playSpace } from "./synths/space";
import { playXylophone } from "./synths/xylophone";

export type VoiceHandle = {
  stop: (when?: number) => void;
};

type SynthFn = (
  ctx: AudioContext,
  destination: AudioNode,
  frequency: number,
  keyIndex: number,
) => VoiceHandle;

const SYNTHS: Record<SoundCategoryId, SynthFn> = {
  piano: playPiano,
  xylophone: playXylophone,
  animals: playAnimal,
  bells: playBells,
  space: playSpace,
  drums: playDrums,
};

/**
 * Shared Web Audio engine — one AudioContext, master gain, light bus compression.
 * Touch/click handlers call noteOn/noteOff; resume() unlocks audio on first gesture.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private category: SoundCategoryId = "piano";
  private active = new Map<number, VoiceHandle>();

  async resume(): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state !== "running") {
      await ctx.resume();
    }
  }

  setCategory(id: SoundCategoryId): void {
    this.releaseAll();
    this.category = id;
  }

  getCategory(): SoundCategoryId {
    return this.category;
  }

  noteOn(keyIndex: number, frequency: number): void {
    const ctx = this.ensureContext();
    if (ctx.state !== "running") {
      void ctx.resume();
    }
    this.noteOff(keyIndex);

    const synth = SYNTHS[this.category];
    const handle = synth(ctx, this.master!, frequency, keyIndex);
    this.active.set(keyIndex, handle);
  }

  noteOff(keyIndex: number): void {
    const voice = this.active.get(keyIndex);
    if (!voice) return;
    voice.stop();
    this.active.delete(keyIndex);
  }

  releaseAll(): void {
    for (const [key, voice] of this.active) {
      voice.stop();
      this.active.delete(key);
    }
  }

  private ensureContext(): AudioContext {
    if (this.ctx) return this.ctx;

    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctx({ latencyHint: "interactive" });

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.85;

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -18;
    this.compressor.knee.value = 12;
    this.compressor.ratio.value = 4;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.12;

    this.master.connect(this.compressor);
    this.compressor.connect(this.ctx.destination);
    return this.ctx;
  }
}

export const audioEngine = new AudioEngine();
