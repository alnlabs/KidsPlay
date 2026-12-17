import type { CategoryId } from '../data/categories'

/** Recorded clips under `/public/sounds`. */
const SAMPLE_MAP: Partial<Record<CategoryId, Record<string, string>>> = {
  animals: {
    cat: '/sounds/animals/cat.mp3',
    dog: '/sounds/animals/dog.mp3',
    bird: '/sounds/animals/bird.mp3',
    cow: '/sounds/animals/cow.mp3',
    frog: '/sounds/animals/frog.mp3',
    duck: '/sounds/animals/duck.mp3',
    lion: '/sounds/animals/lion.mp3',
    horse: '/sounds/animals/horse.mp3',
    sheep: '/sounds/animals/sheep.mp3',
    bee: '/sounds/animals/bee.mp3',
    monkey: '/sounds/animals/monkey.mp3',
    rooster: '/sounds/animals/rooster.mp3',
  },
  farm: {
    sheep: '/sounds/farm/sheep.mp3',
    goat: '/sounds/farm/goat.mp3',
    rooster: '/sounds/farm/rooster.mp3',
    pig: '/sounds/farm/pig.mp3',
    donkey: '/sounds/farm/donkey.mp3',
    chicken: '/sounds/farm/chicken.mp3',
    wolf: '/sounds/farm/wolf.mp3',
    owl: '/sounds/farm/owl.mp3',
  },
  vehicles: {
    horn: '/sounds/vehicles/horn.mp3',
    truck: '/sounds/vehicles/truck.mp3',
    train: '/sounds/vehicles/train.mp3',
    railhorn: '/sounds/vehicles/railhorn.mp3',
    jet: '/sounds/vehicles/jet.mp3',
    boat: '/sounds/vehicles/boat.mp3',
    atv: '/sounds/vehicles/atv.mp3',
    start: '/sounds/vehicles/start.mp3',
  },
  nature: {
    rain: '/sounds/nature/rain.mp3',
    thunder: '/sounds/nature/thunder.mp3',
    wind: '/sounds/nature/wind.mp3',
    waves: '/sounds/nature/waves.mp3',
    fire: '/sounds/nature/fire.mp3',
    leaves: '/sounds/nature/leaves.mp3',
    cricket: '/sounds/nature/cricket.mp3',
    river: '/sounds/nature/river.mp3',
  },
  funny: {
    boing: '/sounds/funny/boing.mp3',
    pop: '/sounds/funny/pop.mp3',
    whoosh: '/sounds/funny/whoosh.mp3',
    horn: '/sounds/funny/horn.mp3',
    laugh: '/sounds/funny/laugh.mp3',
    splat: '/sounds/funny/splat.mp3',
    magic: '/sounds/funny/magic.mp3',
    whistle: '/sounds/funny/whistle.mp3',
  },
}

export function sampleUrlFor(category: CategoryId, keyId: string): string | null {
  return SAMPLE_MAP[category]?.[keyId] ?? null
}

export function allSampleUrls(): string[] {
  return Object.values(SAMPLE_MAP).flatMap((group) => Object.values(group))
}

export function categoryUsesSamples(category: CategoryId): boolean {
  return Boolean(SAMPLE_MAP[category])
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
}

export const sampleBank = new SampleBank()
