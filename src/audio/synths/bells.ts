import type { VoiceHandle } from "../engine";
import { createVoice, now, releaseGain, stopOscillators } from "./helpers";

/** Inharmonic chime / bell with long sparkle */
export function playBells(
  ctx: AudioContext,
  destination: AudioNode,
  frequency: number,
): VoiceHandle {
  const t0 = now(ctx);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.55, t0 + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.18, t0 + 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.2);
  gain.connect(destination);

  // Slight inharmonic partials for metal character
  const partials = [1, 2.0, 2.74, 3.76, 5.4];
  const amps = [0.45, 0.28, 0.2, 0.12, 0.08];
  const oscs: OscillatorNode[] = [];

  partials.forEach((mult, i) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency * mult * 1.01, t0);
    const p = ctx.createGain();
    p.gain.setValueAtTime(amps[i], t0);
    p.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2 + i * 0.35);
    osc.connect(p);
    p.connect(gain);
    osc.start(t0);
    oscs.push(osc);
  });

  let stopped = false;
  return createVoice((when) => {
    if (stopped) return;
    stopped = true;
    const t = when ?? now(ctx);
    releaseGain(gain, ctx, 0.35, t);
    stopOscillators(oscs, t + 0.4);
  });
}
