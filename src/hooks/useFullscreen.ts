import { useCallback, useEffect, useState } from 'react'

function getFullscreenElement(): Element | null {
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null
  }
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null
}

async function requestFs(el: HTMLElement): Promise<void> {
  const anyEl = el as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void
  }
  if (el.requestFullscreen) {
    await el.requestFullscreen()
  } else if (anyEl.webkitRequestFullscreen) {
    await anyEl.webkitRequestFullscreen()
  }
}

async function exitFs(): Promise<void> {
  const doc = document as Document & {
    webkitExitFullscreen?: () => Promise<void> | void
  }
  if (document.exitFullscreen) {
    await document.exitFullscreen()
  } else if (doc.webkitExitFullscreen) {
    await doc.webkitExitFullscreen()
  }
}

export function useFullscreen(locked: boolean) {
  const [active, setActive] = useState(false)

  useEffect(() => {
    const sync = () => setActive(Boolean(getFullscreenElement()))
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('webkitfullscreenchange', sync)
    sync()
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      document.removeEventListener('webkitfullscreenchange', sync)
    }
  }, [])

  const enter = useCallback(async () => {
    try {
      await requestFs(document.documentElement)
    } catch {
      // iOS Safari often blocks programmatic fullscreen; CSS immersive still helps.
    }
  }, [])

  const exit = useCallback(async () => {
    if (locked) return
    try {
      await exitFs()
    } catch {
      /* ignore */
    }
  }, [locked])

  const toggle = useCallback(async () => {
    if (active) {
      await exit()
    } else {
      await enter()
    }
  }, [active, enter, exit])

  return { active, enter, exit, toggle }
}
