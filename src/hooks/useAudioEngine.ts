import { useCallback, useRef } from 'react'
import { audioEngine } from '../audio/engine'
import type { CategoryId, KeyDef } from '../data/categories'

export function useAudioEngine() {
  const unlocked = useRef(false)

  const unlock = useCallback(async () => {
    await audioEngine.unlock()
    unlocked.current = true
  }, [])

  const play = useCallback((category: CategoryId, key: KeyDef) => {
    if (!unlocked.current) {
      void audioEngine.unlock().then(() => {
        unlocked.current = true
        audioEngine.play(category, key)
      })
      return
    }
    audioEngine.play(category, key)
  }, [])

  return { unlock, play }
}
