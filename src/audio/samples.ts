import type { CategoryId } from '../data/categories'

/** Recorded clips under `/public/sounds`. */
const ANIMAL_SAMPLES: Record<string, string> = {
  cat: '/sounds/animals/cat.mp3',
  dog: '/sounds/animals/dog.mp3',
  bird: '/sounds/animals/bird.mp3',
  cow: '/sounds/animals/cow.mp3',
  frog: '/sounds/animals/frog.mp3',
  duck: '/sounds/animals/duck.mp3',
  lion: '/sounds/animals/lion.mp3',
  horse: '/sounds/animals/horse.mp3',
}

export function sampleUrlFor(category: CategoryId, keyId: string): string | null {
  if (category === 'animals') {
    return ANIMAL_SAMPLES[keyId] ?? null
  }
  return null
}

export function allSampleUrls(): string[] {
  return Object.values(ANIMAL_SAMPLES)
}

/**
 * Decodes and caches AudioBuffers. Falls back to null on failure so the
 * synth path can still play.
 */
export class SampleBank {
  private cache = new Map<string, AudioBuffer | null>()
  private inflight = new Map<string, Promise<AudioBuffer | null>>()

  async preload(ctx: AudioContext, urls: string[]): Promise<void> {
    await Promise.all(urls.map((url) => this.load(ctx, url)))
  }

  async load(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
    if (this.cache.has(url)) return this.cache.get(url) ?? null
    const pending = this.inflight.get(url)
    if (pending) return pending

    const job = (async () => {
      try {
        const res = await fetch(url)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.arrayBuffer()
        const buffer = await ctx.decodeAudioData(data.slice(0))
        this.cache.set(url, buffer)
        return buffer
      } catch {
        this.cache.set(url, null)
        return null
      } finally {
        this.inflight.delete(url)
      }
    })()

    this.inflight.set(url, job)
    return job
  }

  getCached(url: string): AudioBuffer | null | undefined {
    return this.cache.get(url)
  }

  play(
    ctx: AudioContext,
    destination: AudioNode,
    buffer: AudioBuffer,
    opts: { gain?: number } = {},
  ): void {
    const now = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const gain = ctx.createGain()
    gain.gain.value = opts.gain ?? 0.9
    src.connect(gain)
    gain.connect(destination)
    src.start(now)
  }
}

export const sampleBank = new SampleBank()
