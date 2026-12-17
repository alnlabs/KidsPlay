import type { VoiceHandle } from "../engine";
import { createVoice, now, releaseGain, stopOscillators } from "./helpers";

type AnimalVoice = (
  ctx: AudioContext,
  destination: AudioNode,
  frequency: number,
) => VoiceHandle;

const ANIMALS: AnimalVoice[] = [
  meow,
  bark,
  chirp,
  moo,
  ribbit,
  quack,
  roar,
  neigh,
  hoot,
  bleat,
  squeak,
  howl,
  trumpet,
];

/** Each key maps to a distinct animal-like synth voice */
export function playAnimal(
  ctx: AudioContext,
  destination: AudioNode,
  frequency: number,
  keyIndex: number,
): VoiceHandle {
  const voice = ANIMALS[keyIndex % ANIMALS.length];
  return voice(ctx, destination, frequency);
}

function meow(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(frequency * 1.4, t0);
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.85, t0 + 0.28);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(800, t0);
  filter.frequency.exponentialRampToValueAtTime(1600, t0 + 0.12);
  filter.frequency.exponentialRampToValueAtTime(700, t0 + 0.35);
  filter.Q.value = 6;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.45, t0 + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return gated([osc], gain, ctx, 0.12);
}

function bark(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "square";
  osc.frequency.setValueAtTime(frequency * 0.7, t0);
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.35, t0 + 0.12);

  const noise = noiseBurst(ctx, 0.08, 0.35);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.6, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);

  osc.connect(filter);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  osc.start(t0);
  noise.start(t0);

  return gated([osc], gain, ctx, 0.08, () => {
    try {
      noise.stop();
    } catch {
      /* noop */
    }
  });
}

function chirp(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const carrier = ctx.createOscillator();
  const mod = ctx.createOscillator();
  const modGain = ctx.createGain();
  mod.frequency.value = frequency * 3.2;
  modGain.gain.value = frequency * 2.5;
  mod.connect(modGain);
  modGain.connect(carrier.frequency);
  carrier.frequency.setValueAtTime(frequency * 2, t0);
  carrier.frequency.exponentialRampToValueAtTime(frequency * 3.2, t0 + 0.08);
  carrier.frequency.exponentialRampToValueAtTime(frequency * 1.8, t0 + 0.2);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.35, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);

  carrier.connect(gain);
  gain.connect(destination);
  carrier.start(t0);
  mod.start(t0);

  return gated([carrier, mod], gain, ctx, 0.06);
}

function moo(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(frequency * 0.45, t0);
  osc.frequency.linearRampToValueAtTime(frequency * 0.38, t0 + 0.55);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(400, t0);
  filter.frequency.linearRampToValueAtTime(280, t0 + 0.5);
  filter.Q.value = 2;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.5, t0 + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return gated([osc], gain, ctx, 0.15);
}

function ribbit(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(frequency * 0.9, t0);
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.55, t0 + 0.15);

  const gain = ctx.createGain();
  // Croak pulse
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.55, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.08, t0 + 0.07);
  gain.gain.exponentialRampToValueAtTime(0.45, t0 + 0.11);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return gated([osc], gain, ctx, 0.08);
}

function quack(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "square";
  osc.frequency.setValueAtTime(frequency * 1.1, t0);
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.7, t0 + 0.12);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1100;
  filter.Q.value = 3;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.4, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return gated([osc], gain, ctx, 0.08);
}

function roar(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const noise = noiseBurst(ctx, 0.55, 1);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(frequency * 0.8, t0);
  filter.frequency.linearRampToValueAtTime(frequency * 0.4, t0 + 0.5);
  filter.Q.value = 1.5;

  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(frequency * 0.25, t0);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.55, t0 + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);

  noise.connect(filter);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  noise.start(t0);
  osc.start(t0);

  return gated([osc], gain, ctx, 0.2, () => {
    try {
      noise.stop();
    } catch {
      /* noop */
    }
  });
}

function neigh(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(frequency * 0.9, t0);
  osc.frequency.linearRampToValueAtTime(frequency * 1.6, t0 + 0.25);
  osc.frequency.linearRampToValueAtTime(frequency * 0.7, t0 + 0.55);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 4;
  filter.frequency.setValueAtTime(700, t0);
  filter.frequency.linearRampToValueAtTime(1800, t0 + 0.3);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.4, t0 + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return gated([osc], gain, ctx, 0.12);
}

function hoot(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(frequency * 0.75, t0);

  const gain = ctx.createGain();
  // Two soft hoots
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.4, t0 + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
  gain.gain.exponentialRampToValueAtTime(0.35, t0 + 0.28);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return gated([osc], gain, ctx, 0.1);
}

function bleat(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(frequency, t0);

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 18;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 40;
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1200;
  filter.Q.value = 5;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.35, t0 + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  osc.start(t0);
  lfo.start(t0);

  return gated([osc, lfo], gain, ctx, 0.1);
}

function squeak(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(frequency * 3.2, t0);
  osc.frequency.exponentialRampToValueAtTime(frequency * 4.5, t0 + 0.06);
  osc.frequency.exponentialRampToValueAtTime(frequency * 2.8, t0 + 0.14);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.3, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return gated([osc], gain, ctx, 0.05);
}

function howl(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(frequency * 0.7, t0);
  osc.frequency.linearRampToValueAtTime(frequency * 1.15, t0 + 0.45);
  osc.frequency.linearRampToValueAtTime(frequency * 0.85, t0 + 0.9);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.4, t0 + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.0);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return gated([osc], gain, ctx, 0.2);
}

function trumpet(ctx: AudioContext, destination: AudioNode, frequency: number): VoiceHandle {
  // Elephant-ish trumpet
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(frequency * 0.55, t0);
  osc.frequency.linearRampToValueAtTime(frequency * 0.95, t0 + 0.35);
  osc.frequency.linearRampToValueAtTime(frequency * 0.5, t0 + 0.7);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(500, t0);
  filter.frequency.linearRampToValueAtTime(1400, t0 + 0.3);
  filter.Q.value = 3;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.5, t0 + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.8);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return gated([osc], gain, ctx, 0.18);
}

function noiseBurst(
  ctx: AudioContext,
  durationSec: number,
  amplitude: number,
): AudioBufferSourceNode {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * amplitude * (1 - i / length);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  return src;
}

function gated(
  oscs: OscillatorNode[],
  gain: GainNode,
  ctx: AudioContext,
  releaseSec: number,
  extraStop?: () => void,
): VoiceHandle {
  let stopped = false;
  return createVoice((when) => {
    if (stopped) return;
    stopped = true;
    const t = when ?? now(ctx);
    releaseGain(gain, ctx, releaseSec, t);
    stopOscillators(oscs, t + releaseSec + 0.05);
    extraStop?.();
  });
}
