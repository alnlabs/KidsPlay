import type { VoiceHandle } from "../engine";
import { createVoice, now, releaseGain, stopOscillators } from "./helpers";

/** Soft multi-harmonic piano-ish tone */
export function playPiano(
  ctx: AudioContext,
  destination: AudioNode,
  frequency: number,
): VoiceHandle {
  const t0 = now(ctx);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.55, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.28, t0 + 0.18);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
  gain.connect(destination);

  const partials: Array<[number, number, OscillatorType]> = [
    [1, 0.55, "triangle"],
    [2, 0.22, "sine"],
    [3, 0.1, "sine"],
    [4, 0.05, "sine"],
  ];

  const oscs: OscillatorNode[] = [];
  for (const [mult, amp, type] of partials) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency * mult, t0);
    const pGain = ctx.createGain();
    pGain.gain.value = amp;
    osc.connect(pGain);
    pGain.connect(gain);
    osc.start(t0);
    oscs.push(osc);
  }

  // Quiet hammer noise for attack
  const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.02), ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuf;
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.08, t0);
  nGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.03);
  const nFilter = ctx.createBiquadFilter();
  nFilter.type = "bandpass";
  nFilter.frequency.value = frequency * 2;
  nFilter.Q.value = 1.2;
  noise.connect(nFilter);
  nFilter.connect(nGain);
  nGain.connect(gain);
  noise.start(t0);

  let stopped = false;
  return createVoice((when) => {
    if (stopped) return;
    stopped = true;
    const t = when ?? now(ctx);
    releaseGain(gain, ctx, 0.18, t);
    stopOscillators(oscs, t + 0.22);
    try {
      noise.stop(t + 0.05);
    } catch {
      /* noop */
    }
  });
}
