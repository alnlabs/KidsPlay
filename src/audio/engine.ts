import type { CategoryId, KeyDef } from '../data/categories'
import { voiceId } from '../data/categories'
import { midiToHz } from './notes'
import { playSynthInstrument } from './instruments'
import { allSampleUrls, sampleBank, sampleUrlFor } from './samples'

type ActiveVoice = {
  id: string
  category: CategoryId
  key: KeyDef
  buffer: AudioBuffer | null
  /** When set, voice is paused at this sample offset (seconds). */
  pausedAt: number | null
  stop: (opts?: { pause?: boolean }) => void
}

type Listener = (playingId: string | null) => void

/**
 * Shared Web Audio engine with exclusive play/pause:
 * starting one voice stops any other.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private samplesReady = false
  private active: ActiveVoice | null = null
  private listeners = new Set<Listener>()
  private generation = 0

  private ensure(): AudioContext {
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new Ctx()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0.85
      this.master.connect(this.ctx.destination)
    }
    return this.ctx
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    listener(this.activeId)
    return () => this.listeners.delete(listener)
  }

  get activeId(): string | null {
    if (!this.active || this.active.pausedAt != null) return null
    return this.active.id
  }

  private notify(): void {
    const id = this.activeId
    for (const listener of this.listeners) listener(id)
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

  stopAll(): void {
    if (!this.active) return
    this.active.stop({ pause: false })
    this.active = null
    this.notify()
  }

  /**
   * Toggle a key: play if idle/other, pause if this key is already playing.
   */
  async toggle(category: CategoryId, key: KeyDef): Promise<'playing' | 'paused'> {
    const ctx = this.ensure()
    if (ctx.state === 'suspended') await ctx.resume()
    if (!this.samplesReady) {
      this.samplesReady = true
      void sampleBank.preload(ctx, allSampleUrls())
    }

    const id = voiceId(category, key.id)
    const master = this.master
    if (!master) return 'paused'

    // Same key playing → pause.
    if (this.active?.id === id && this.active.pausedAt == null) {
      this.active.stop({ pause: true })
      this.notify()
      return 'paused'
    }

    // Same key paused with resumable sample → resume.
    if (this.active?.id === id && this.active.pausedAt != null && this.active.buffer) {
      const { buffer, pausedAt } = this.active
      this.active = null
      this.startSample(ctx, master, category, key, id, buffer, pausedAt)
      return 'playing'
    }

    // Anything else → exclusive start.
    this.stopAll()
    await this.start(ctx, master, category, key, id)
    return this.activeId === id ? 'playing' : 'paused'
  }

  private async start(
    ctx: AudioContext,
    master: GainNode,
    category: CategoryId,
    key: KeyDef,
    id: string,
  ): Promise<void> {
    const gen = ++this.generation
    const url = sampleUrlFor(category, key.id)
    let buffer: AudioBuffer | null = null

    if (url) {
      const cached = sampleBank.getCached(url)
      buffer = cached === undefined ? await sampleBank.load(ctx, url) : cached
    }

    if (gen !== this.generation) return

    if (buffer) {
      this.startSample(ctx, master, category, key, id, buffer, 0)
      return
    }

    this.startSynth(ctx, master, category, key, id)
  }

  private startSample(
    ctx: AudioContext,
    master: GainNode,
    category: CategoryId,
    key: KeyDef,
    id: string,
    buffer: AudioBuffer,
    offset: number,
  ): void {
    const safeOffset = Math.max(0, Math.min(offset, Math.max(buffer.duration - 0.04, 0)))
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const gain = ctx.createGain()
    gain.gain.value = 0.9
    src.connect(gain)
    gain.connect(master)

    const startedAt = ctx.currentTime
    let closed = false

    const closeNodes = () => {
      try {
        src.stop()
      } catch {
        /* already stopped */
      }
      try {
        src.disconnect()
        gain.disconnect()
      } catch {
        /* ignore */
      }
    }

    const voice: ActiveVoice = {
      id,
      category,
      key,
      buffer,
      pausedAt: null,
      stop: ({ pause } = {}) => {
        if (closed) return
        closed = true
        const elapsed = safeOffset + (ctx.currentTime - startedAt)
        closeNodes()
        if (pause && elapsed < buffer.duration - 0.05 && this.active?.id === id) {
          this.active.pausedAt = elapsed
        } else if (this.active?.id === id) {
          this.active = null
        }
      },
    }

    src.onended = () => {
      if (closed) return
      closed = true
      if (this.active?.id === id && this.active.pausedAt == null) {
        this.active = null
        this.notify()
      }
    }

    this.active = voice
    src.start(0, safeOffset)
    this.notify()
  }

  private startSynth(
    ctx: AudioContext,
    master: GainNode,
    category: CategoryId,
    key: KeyDef,
    id: string,
  ): void {
    const synth = playSynthInstrument(ctx, master, category, key)
    const approxDur =
      category === 'space' ? 2.0 : category === 'piano' || category === 'bells' ? 1.5 : 0.5
    const timer = window.setTimeout(() => {
      if (this.active?.id === id && this.active.pausedAt == null) {
        this.active = null
        this.notify()
      }
    }, approxDur * 1000 + 60)

    this.active = {
      id,
      category,
      key,
      buffer: null,
      pausedAt: null,
      stop: () => {
        window.clearTimeout(timer)
        synth.stop()
        if (this.active?.id === id) this.active = null
      },
    }
    this.notify()
  }
}

export const audioEngine = new AudioEngine()

export { midiToHz }
