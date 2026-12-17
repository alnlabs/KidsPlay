import type { VoiceHandle } from "../engine";

export function now(ctx: AudioContext): number {
  return ctx.currentTime;
}

export function createVoice(
  stop: (when?: number) => void,
): VoiceHandle {
  return { stop };
}

/** Soft exponential release helper */
export function releaseGain(
  gain: GainNode,
  ctx: AudioContext,
  releaseSec = 0.12,
  when = ctx.currentTime,
): void {
  const g = gain.gain;
  const current = Math.max(g.value, 0.0001);
  g.cancelScheduledValues(when);
  g.setValueAtTime(current, when);
  g.exponentialRampToValueAtTime(0.0001, when + releaseSec);
}

export function stopOscillators(
  oscs: OscillatorNode[],
  when: number,
): void {
  for (const osc of oscs) {
    try {
      osc.stop(when);
    } catch {
      /* already stopped */
    }
  }
}
