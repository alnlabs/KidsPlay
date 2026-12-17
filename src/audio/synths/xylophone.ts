import type { VoiceHandle } from "../engine";
import { createVoice, now, releaseGain, stopOscillators } from "./helpers";

/** Bright wooden-bar pluck with short decay */
export function playXylophone(
  ctx: AudioContext,
  destination: AudioNode,
  frequency: number,
): VoiceHandle {
  const t0 = now(ctx);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.7, t0 + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
  gain.connect(destination);

  const ratios = [1, 2.76, 4.07];
  const amps = [0.7, 0.28, 0.12];
  const oscs: OscillatorNode[] = [];

  ratios.forEach((ratio, i) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency * ratio, t0);
    const p = ctx.createGain();
    p.gain.value = amps[i];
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
    releaseGain(gain, ctx, 0.08, t);
    stopOscillators(oscs, t + 0.12);
  });
}
