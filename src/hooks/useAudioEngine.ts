import { useCallback, useEffect, useRef, useState } from 'react'
import { audioEngine } from '../audio/engine'
import type { CategoryId, KeyDef } from '../data/categories'

export function useAudioEngine() {
  const unlocked = useRef(false)
  const [playingId, setPlayingId] = useState<string | null>(null)

  useEffect(() => audioEngine.subscribe(setPlayingId), [])

  const unlock = useCallback(async () => {
    await audioEngine.unlock()
    unlocked.current = true
  }, [])

  const toggle = useCallback(async (category: CategoryId, key: KeyDef) => {
    if (!unlocked.current) {
      await audioEngine.unlock()
      unlocked.current = true
    }
    return audioEngine.toggle(category, key)
  }, [])

  const stopAll = useCallback(() => {
    audioEngine.stopAll()
  }, [])

  return { unlock, toggle, stopAll, playingId }
}
