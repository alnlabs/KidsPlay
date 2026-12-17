import type { VoiceHandle } from "../engine";
import { createVoice, now, releaseGain, stopOscillators } from "./helpers";

/** Detuned soft synth pad with motion */
export function playSpace(
  ctx: AudioContext,
  destination: AudioNode,
  frequency: number,
): VoiceHandle {
  const t0 = now(ctx);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.42, t0 + 0.08);
  gain.gain.setValueAtTime(0.42, t0 + 0.08);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(600, t0);
  filter.frequency.exponentialRampToValueAtTime(2800, t0 + 0.35);
  filter.Q.value = 4;

  const delay = ctx.createDelay(1.0);
  delay.delayTime.value = 0.18;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.28;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;

  gain.connect(filter);
  filter.connect(destination);
  filter.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(destination);

  const oscs: OscillatorNode[] = [];
  const detunes = [-7, 0, 9];
  for (const cents of detunes) {
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(frequency, t0);
    osc.detune.setValueAtTime(cents, t0);
    const p = ctx.createGain();
    p.gain.value = 0.22;
    osc.connect(p);
    p.connect(gain);
    osc.start(t0);
    oscs.push(osc);
  }

  // Slow vibrato / filter swirl
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 0.35;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 420;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start(t0);
  oscs.push(lfo);

  let stopped = false;
  return createVoice((when) => {
    if (stopped) return;
    stopped = true;
    const t = when ?? now(ctx);
    releaseGain(gain, ctx, 0.45, t);
    stopOscillators(oscs, t + 0.55);
  });
}
