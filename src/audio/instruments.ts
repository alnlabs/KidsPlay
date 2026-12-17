import type { CategoryId, KeyDef } from '../data/categories'
import { midiToHz } from './notes'

/** Handle that stops a synth one-shot / pad voice. */
export type SynthVoice = {
  stop: () => void
}

function env(
  ctx: AudioContext,
  param: AudioParam,
  peak: number,
  attack: number,
  release: number,
  now = ctx.currentTime,
): void {
  param.cancelScheduledValues(now)
  param.setValueAtTime(0.0001, now)
  param.exponentialRampToValueAtTime(Math.max(peak, 0.0001), now + attack)
  param.exponentialRampToValueAtTime(0.0001, now + attack + release)
}

function connectOut(
  destination: AudioNode,
  nodes: AudioNode[],
  gain: GainNode,
): void {
  let prev: AudioNode | null = null
  for (const n of nodes) {
    if (prev) prev.connect(n)
    prev = n
  }
  if (prev) prev.connect(gain)
  gain.connect(destination)
}

function noiseBuffer(ctx: AudioContext, seconds = 0.3): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  return buf
}

function playPiano(ctx: AudioContext, out: AudioNode, key: KeyDef): void {
  const now = ctx.currentTime
  const freq = midiToHz(key.midi)
  const gain = ctx.createGain()
  env(ctx, gain.gain, 0.55, 0.01, 1.4, now)

  const partials: Array<[number, number, OscillatorType]> = [
    [1, 0.7, 'triangle'],
    [2, 0.22, 'sine'],
    [3, 0.08, 'sine'],
  ]

  for (const [mult, amp, type] of partials) {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq * mult, now)
    g.gain.value = amp
    osc.connect(g)
    g.connect(gain)
    osc.start(now)
    osc.stop(now + 1.6)
  }
  gain.connect(out)
}

function playXylophone(ctx: AudioContext, out: AudioNode, key: KeyDef): void {
  const now = ctx.currentTime
  const freq = midiToHz(key.midi)
  const gain = ctx.createGain()
  env(ctx, gain.gain, 0.7, 0.002, 0.35, now)

  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, now)

  const bright = ctx.createOscillator()
  const brightGain = ctx.createGain()
  bright.type = 'triangle'
  bright.frequency.setValueAtTime(freq * 2.76, now)
  brightGain.gain.value = 0.35

  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(freq * 1.5, now)
  filter.Q.value = 4

  osc.connect(filter)
  bright.connect(brightGain)
  brightGain.connect(filter)
  filter.connect(gain)
  gain.connect(out)

  osc.start(now)
  bright.start(now)
  osc.stop(now + 0.5)
  bright.stop(now + 0.5)
}

function playBells(ctx: AudioContext, out: AudioNode, key: KeyDef): void {
  const now = ctx.currentTime
  const freq = midiToHz(key.midi)
  const gain = ctx.createGain()
  env(ctx, gain.gain, 0.45, 0.005, 2.2, now)

  // Inharmonic partials for a bell-ish metallic shimmer
  const ratios = [1, 2.0, 2.76, 3.71, 5.4]
  const amps = [0.55, 0.3, 0.22, 0.12, 0.08]

  ratios.forEach((r, i) => {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq * r, now)
    g.gain.value = amps[i]
    osc.connect(g)
    g.connect(gain)
    osc.start(now)
    osc.stop(now + 2.4)
  })
  gain.connect(out)
}

function playSpace(ctx: AudioContext, out: AudioNode, key: KeyDef): void {
  const now = ctx.currentTime
  const freq = midiToHz(key.midi)
  const gain = ctx.createGain()
  env(ctx, gain.gain, 0.4, 0.05, 1.8, now)

  const oscA = ctx.createOscillator()
  const oscB = ctx.createOscillator()
  oscA.type = 'sawtooth'
  oscB.type = 'sawtooth'
  oscA.frequency.setValueAtTime(freq, now)
  oscB.frequency.setValueAtTime(freq * 1.005, now)
  oscA.detune.setValueAtTime(-6, now)
  oscB.detune.setValueAtTime(8, now)

  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(freq * 4, now)
  filter.frequency.exponentialRampToValueAtTime(freq * 1.2, now + 1.5)
  filter.Q.value = 6

  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.type = 'sine'
  lfo.frequency.value = 4.5
  lfoGain.gain.value = 18
  lfo.connect(lfoGain)
  lfoGain.connect(oscA.frequency)

  const delay = ctx.createDelay(1)
  delay.delayTime.value = 0.22
  const feedback = ctx.createGain()
  feedback.gain.value = 0.28
  delay.connect(feedback)
  feedback.connect(delay)

  oscA.connect(filter)
  oscB.connect(filter)
  filter.connect(gain)
  gain.connect(out)
  filter.connect(delay)
  delay.connect(out)

  oscA.start(now)
  oscB.start(now)
  lfo.start(now)
  oscA.stop(now + 2)
  oscB.stop(now + 2)
  lfo.stop(now + 2)
}

function playNoiseBurst(
  ctx: AudioContext,
  out: AudioNode,
  opts: {
    duration: number
    peak: number
    type: BiquadFilterType
    freq: number
    q?: number
    attack?: number
  },
): void {
  const now = ctx.currentTime
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, Math.max(opts.duration, 0.05))
  const filter = ctx.createBiquadFilter()
  filter.type = opts.type
  filter.frequency.setValueAtTime(opts.freq, now)
  filter.Q.value = opts.q ?? 1
  const gain = ctx.createGain()
  env(ctx, gain.gain, opts.peak, opts.attack ?? 0.005, opts.duration, now)
  connectOut(out, [src, filter], gain)
  src.start(now)
  src.stop(now + opts.duration + 0.05)
}

function playDrums(ctx: AudioContext, out: AudioNode, key: KeyDef): void {
  const now = ctx.currentTime
  const id = key.id

  if (id === 'kick') {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(150, now)
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.18)
    env(ctx, gain.gain, 0.95, 0.002, 0.28, now)
    osc.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 0.35)
    return
  }

  if (id === 'snare') {
    const osc = ctx.createOscillator()
    const og = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(180, now)
    env(ctx, og.gain, 0.35, 0.002, 0.12, now)
    osc.connect(og)
    og.connect(out)
    osc.start(now)
    osc.stop(now + 0.2)
    playNoiseBurst(ctx, out, {
      duration: 0.18,
      peak: 0.55,
      type: 'highpass',
      freq: 1200,
      q: 0.7,
    })
    return
  }

  if (id === 'hat') {
    playNoiseBurst(ctx, out, {
      duration: 0.06,
      peak: 0.4,
      type: 'highpass',
      freq: 7000,
      q: 0.8,
      attack: 0.001,
    })
    return
  }

  if (id === 'tom') {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(220, now)
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.25)
    env(ctx, gain.gain, 0.7, 0.004, 0.3, now)
    osc.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 0.35)
    return
  }

  if (id === 'clap') {
    playNoiseBurst(ctx, out, {
      duration: 0.12,
      peak: 0.55,
      type: 'bandpass',
      freq: 1800,
      q: 1.2,
    })
    return
  }

  if (id === 'rim') {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(700, now)
    env(ctx, gain.gain, 0.25, 0.001, 0.05, now)
    osc.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 0.08)
    return
  }

  if (id === 'crash') {
    playNoiseBurst(ctx, out, {
      duration: 0.9,
      peak: 0.35,
      type: 'highpass',
      freq: 4500,
      q: 0.5,
      attack: 0.002,
    })
    return
  }

  // cowbell
  const a = ctx.createOscillator()
  const b = ctx.createOscillator()
  const gain = ctx.createGain()
  a.type = 'square'
  b.type = 'square'
  a.frequency.setValueAtTime(540, now)
  b.frequency.setValueAtTime(800, now)
  env(ctx, gain.gain, 0.28, 0.002, 0.25, now)
  a.connect(gain)
  b.connect(gain)
  gain.connect(out)
  a.start(now)
  b.start(now)
  a.stop(now + 0.3)
  b.stop(now + 0.3)
}

function playAnimals(ctx: AudioContext, out: AudioNode, key: KeyDef): void {
  const now = ctx.currentTime
  const id = key.id

  if (id === 'cat') {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(700, now)
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.25)
    env(ctx, gain.gain, 0.35, 0.02, 0.35, now)
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 900
    filter.Q.value = 5
    osc.connect(filter)
    filter.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 0.45)
    return
  }

  if (id === 'dog') {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(220, now)
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.12)
    env(ctx, gain.gain, 0.4, 0.005, 0.15, now)
    osc.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 0.22)
    // second bark
    const osc2 = ctx.createOscillator()
    const g2 = ctx.createGain()
    osc2.type = 'square'
    osc2.frequency.setValueAtTime(200, now + 0.18)
    osc2.frequency.exponentialRampToValueAtTime(100, now + 0.3)
    env(ctx, g2.gain, 0.35, 0.005, 0.14, now + 0.18)
    osc2.connect(g2)
    g2.connect(out)
    osc2.start(now + 0.18)
    osc2.stop(now + 0.4)
    return
  }

  if (id === 'bird') {
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.08
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(1800 + i * 200, t)
      osc.frequency.exponentialRampToValueAtTime(2400 + i * 150, t + 0.05)
      env(ctx, gain.gain, 0.25, 0.005, 0.06, t)
      osc.connect(gain)
      gain.connect(out)
      osc.start(t)
      osc.stop(t + 0.1)
    }
    return
  }

  if (id === 'cow') {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(140, now)
    osc.frequency.linearRampToValueAtTime(100, now + 0.5)
    env(ctx, gain.gain, 0.35, 0.05, 0.55, now)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 400
    osc.connect(filter)
    filter.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 0.7)
    return
  }

  if (id === 'frog') {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(280, now)
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.15)
    env(ctx, gain.gain, 0.5, 0.01, 0.18, now)
    osc.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 0.25)
    return
  }

  if (id === 'duck') {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(380, now)
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.12)
    env(ctx, gain.gain, 0.3, 0.01, 0.15, now)
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 500
    filter.Q.value = 3
    osc.connect(filter)
    filter.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 0.22)
    return
  }

  if (id === 'lion') {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(90, now)
    osc.frequency.linearRampToValueAtTime(55, now + 0.7)
    env(ctx, gain.gain, 0.45, 0.08, 0.7, now)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(600, now)
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.7)
    osc.connect(filter)
    filter.connect(gain)
    gain.connect(out)
    osc.start(now)
    osc.stop(now + 0.9)
    playNoiseBurst(ctx, out, {
      duration: 0.5,
      peak: 0.15,
      type: 'bandpass',
      freq: 200,
      q: 1,
      attack: 0.05,
    })
    return
  }

  // Generic pitched blip for horse / sheep / bee / monkey / rooster / farm fallbacks
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  const freq = midiToHz(key.midi)
  osc.frequency.setValueAtTime(freq, now)
  osc.frequency.exponentialRampToValueAtTime(Math.max(freq * 0.7, 40), now + 0.35)
  env(ctx, gain.gain, 0.4, 0.01, 0.4, now)
  osc.connect(gain)
  gain.connect(out)
  osc.start(now)
  osc.stop(now + 0.5)
}

/**
 * Start a synth voice and return a stop handle. Used when no sample exists
 * (piano / xylo / bells / space / drums) or as sample fallback.
 */
export function playSynthInstrument(
  ctx: AudioContext,
  destination: AudioNode,
  category: CategoryId,
  key: KeyDef,
): SynthVoice {
  const gain = ctx.createGain()
  gain.connect(destination)
  let stopped = false

  const stop = () => {
    if (stopped) return
    stopped = true
    const now = ctx.currentTime
    try {
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04)
    } catch {
      /* ignore */
    }
    window.setTimeout(() => {
      try {
        gain.disconnect()
      } catch {
        /* ignore */
      }
    }, 80)
  }

  // Route instrument into our controllable gain so stop() can duck it.
  const out: AudioNode = gain

  switch (category) {
    case 'piano':
      playPiano(ctx, out, key)
      break
    case 'xylophone':
      playXylophone(ctx, out, key)
      break
    case 'bells':
      playBells(ctx, out, key)
      break
    case 'space':
      playSpace(ctx, out, key)
      break
    case 'drums':
      playDrums(ctx, out, key)
      break
    case 'animals':
    case 'farm':
    case 'vehicles':
    case 'nature':
    case 'funny':
      playAnimals(ctx, out, key)
      break
  }

  return { stop }
}
