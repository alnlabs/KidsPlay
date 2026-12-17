import type { VoiceHandle } from "../engine";
import { createVoice, now, releaseGain, stopOscillators } from "./helpers";

type DrumHit = (ctx: AudioContext, destination: AudioNode) => VoiceHandle;

const KIT: DrumHit[] = [
  kick,
  snare,
  closedHat,
  openHat,
  tomLow,
  tomMid,
  tomHigh,
  clap,
  rim,
  cowbell,
  shaker,
  woodblock,
  crash,
];

/** Each key is a different percussion voice */
export function playDrums(
  ctx: AudioContext,
  destination: AudioNode,
  _frequency: number,
  keyIndex: number,
): VoiceHandle {
  return KIT[keyIndex % KIT.length](ctx, destination);
}

function kick(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(140, t0);
  osc.frequency.exponentialRampToValueAtTime(42, t0 + 0.14);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.95, t0 + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return oneShot([osc], gain, ctx, 0.08);
}

function snare(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(180, t0);
  osc.frequency.exponentialRampToValueAtTime(120, t0 + 0.08);

  const noise = whiteNoise(ctx, 0.2);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 1200;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.7, t0 + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.55, t0);
  nGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);

  osc.connect(gain);
  noise.connect(filter);
  filter.connect(nGain);
  gain.connect(destination);
  nGain.connect(destination);
  osc.start(t0);
  noise.start(t0);

  return oneShot([osc], gain, ctx, 0.08, () => {
    try {
      noise.stop();
    } catch {
      /* noop */
    }
  });
}

function closedHat(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  return hat(ctx, destination, 0.05, 7000);
}

function openHat(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  return hat(ctx, destination, 0.28, 6500);
}

function hat(
  ctx: AudioContext,
  destination: AudioNode,
  decay: number,
  cutoff: number,
): VoiceHandle {
  const t0 = now(ctx);
  const noise = whiteNoise(ctx, decay + 0.05);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = cutoff;
  filter.Q.value = 0.7;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.4, t0 + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  noise.start(t0);

  let stopped = false;
  return createVoice((when) => {
    if (stopped) return;
    stopped = true;
    const t = when ?? now(ctx);
    releaseGain(gain, ctx, 0.04, t);
    try {
      noise.stop(t + 0.06);
    } catch {
      /* noop */
    }
  });
}

function tomLow(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  return tom(ctx, destination, 110);
}

function tomMid(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  return tom(ctx, destination, 160);
}

function tomHigh(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  return tom(ctx, destination, 220);
}

function tom(ctx: AudioContext, destination: AudioNode, freq: number): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq * 1.5, t0);
  osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.12);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.7, t0 + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return oneShot([osc], gain, ctx, 0.1);
}

function clap(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  const t0 = now(ctx);
  const noise = whiteNoise(ctx, 0.2);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1800;
  filter.Q.value = 1.2;

  const gain = ctx.createGain();
  // Multi-burst clap
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.7, t0 + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.05, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.55, t0 + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  noise.start(t0);

  let stopped = false;
  return createVoice((when) => {
    if (stopped) return;
    stopped = true;
    const t = when ?? now(ctx);
    releaseGain(gain, ctx, 0.05, t);
    try {
      noise.stop(t + 0.08);
    } catch {
      /* noop */
    }
  });
}

function rim(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "square";
  osc.frequency.setValueAtTime(800, t0);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.35, t0 + 0.001);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return oneShot([osc], gain, ctx, 0.04);
}

function cowbell(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  const t0 = now(ctx);
  const o1 = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  o1.type = "square";
  o2.type = "square";
  o1.frequency.value = 540;
  o2.frequency.value = 800;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 700;
  filter.Q.value = 4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.4, t0 + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);

  o1.connect(filter);
  o2.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  o1.start(t0);
  o2.start(t0);

  return oneShot([o1, o2], gain, ctx, 0.08);
}

function shaker(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  const t0 = now(ctx);
  const noise = whiteNoise(ctx, 0.15);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 6000;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.35, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  noise.start(t0);

  let stopped = false;
  return createVoice((when) => {
    if (stopped) return;
    stopped = true;
    const t = when ?? now(ctx);
    releaseGain(gain, ctx, 0.04, t);
    try {
      noise.stop(t + 0.06);
    } catch {
      /* noop */
    }
  });
}

function woodblock(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  const t0 = now(ctx);
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(980, t0);
  osc.frequency.exponentialRampToValueAtTime(620, t0 + 0.05);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.45, t0 + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(t0);

  return oneShot([osc], gain, ctx, 0.05);
}

function crash(ctx: AudioContext, destination: AudioNode): VoiceHandle {
  const t0 = now(ctx);
  const noise = whiteNoise(ctx, 1.2);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(4000, t0);
  filter.frequency.exponentialRampToValueAtTime(1800, t0 + 0.8);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.45, t0 + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  noise.start(t0);

  let stopped = false;
  return createVoice((when) => {
    if (stopped) return;
    stopped = true;
    const t = when ?? now(ctx);
    releaseGain(gain, ctx, 0.2, t);
    try {
      noise.stop(t + 0.25);
    } catch {
      /* noop */
    }
  });
}

function whiteNoise(ctx: AudioContext, durationSec: number): AudioBufferSourceNode {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  return src;
}

function oneShot(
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
