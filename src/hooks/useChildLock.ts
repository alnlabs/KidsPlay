import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'kidsplay.childLock'
const PIN_KEY = 'kidsplay.parentPin'
export const DEFAULT_PIN = '1234'

type LockState = {
  enabled: boolean
  pin: string
}

function readState(): LockState {
  try {
    const enabled = localStorage.getItem(STORAGE_KEY) === '1'
    const pin = localStorage.getItem(PIN_KEY) || DEFAULT_PIN
    return { enabled, pin }
  } catch {
    return { enabled: false, pin: DEFAULT_PIN }
  }
}

export function useChildLock() {
  const [enabled, setEnabled] = useState(() => readState().enabled)
  const [pin, setPin] = useState(() => readState().pin)
  const [gateOpen, setGateOpen] = useState(false)

  const persist = useCallback((nextEnabled: boolean, nextPin = pin) => {
    try {
      localStorage.setItem(STORAGE_KEY, nextEnabled ? '1' : '0')
      localStorage.setItem(PIN_KEY, nextPin)
    } catch {
      /* private mode */
    }
    setEnabled(nextEnabled)
    setPin(nextPin)
  }, [pin])

  const lock = useCallback(() => {
    persist(true)
    setGateOpen(false)
  }, [persist])

  const unlockWithPin = useCallback(
    (attempt: string) => {
      if (attempt === pin) {
        persist(false)
        setGateOpen(false)
        return true
      }
      return false
    },
    [persist, pin],
  )

  const changePin = useCallback(
    (next: string) => {
      if (/^\d{4}$/.test(next)) {
        persist(enabled, next)
        return true
      }
      return false
    },
    [enabled, persist],
  )

  const openGate = useCallback(() => setGateOpen(true), [])
  const closeGate = useCallback(() => setGateOpen(false), [])

  // Soft navigation guard while locked (doesn't stop OS home button).
  useEffect(() => {
    if (!enabled) return
    const onPop = () => {
      window.history.pushState({ kidsplay: 1 }, '')
    }
    window.history.pushState({ kidsplay: 1 }, '')
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [enabled])

  return {
    enabled,
    pin,
    gateOpen,
    lock,
    unlockWithPin,
    changePin,
    openGate,
    closeGate,
  }
}
