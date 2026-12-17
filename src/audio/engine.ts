import type { CategoryId, KeyDef } from '../data/categories'
import { midiToHz } from './notes'
import { playInstrument } from './instruments'
import { allSampleUrls, sampleBank } from './samples'

/**
 * Shared Web Audio engine: one AudioContext, resume-on-gesture,
 * and low-latency scheduling for kid taps.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private samplesReady = false

  private ensure(): AudioContext {
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new Ctx()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0.85
      this.master.connect(this.ctx.destination)
    }
    return this.ctx
  }

  async unlock(): Promise<void> {
    const ctx = this.ensure()
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }
    if (!this.samplesReady) {
      this.samplesReady = true
      void sampleBank.preload(ctx, allSampleUrls())
    }
  }

  play(category: CategoryId, key: KeyDef): void {
    const ctx = this.ensure()
    if (ctx.state === 'suspended') {
      void ctx.resume()
    }
    if (!this.samplesReady) {
      this.samplesReady = true
      void sampleBank.preload(ctx, allSampleUrls())
    }
    const master = this.master
    if (!master) return
    playInstrument(ctx, master, category, key)
  }

  get context(): AudioContext | null {
    return this.ctx
  }
}

export const audioEngine = new AudioEngine()

export { midiToHz }
