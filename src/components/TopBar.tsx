import { useEffect, useRef, useState } from 'react'

type Props = {
  categoryName: string
  categoryBlurb: string
  fullscreen: boolean
  locked: boolean
  canInstall: boolean
  onInstall: () => void
  onToggleFullscreen: () => void
  onOpenParent: () => void
}

export function TopBar({
  categoryName,
  categoryBlurb,
  fullscreen,
  locked,
  canInstall,
  onInstall,
  onToggleFullscreen,
  onOpenParent,
}: Props) {
  const [holdProgress, setHoldProgress] = useState(0)
  const timer = useRef<number | null>(null)
  const start = useRef(0)

  const clearHold = () => {
    if (timer.current) {
      window.clearInterval(timer.current)
      timer.current = null
    }
    setHoldProgress(0)
  }

  useEffect(() => () => clearHold(), [])

  const beginHold = () => {
    if (!locked) {
      onOpenParent()
      return
    }
    start.current = performance.now()
    timer.current = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - start.current) / 1800)
      setHoldProgress(p)
      if (p >= 1) {
        clearHold()
        onOpenParent()
      }
    }, 40)
  }

  return (
    <header className="topbar">
      <div className="brand">
        <p className="brand__name">KidsPlay</p>
        <p className="brand__tag">
          {categoryName}
          <span className="brand__dot" aria-hidden="true">
            ·
          </span>
          <span className="brand__blurb">{categoryBlurb}</span>
        </p>
      </div>

      <div className="topbar__actions">
        {canInstall ? (
          <button
            type="button"
            className="icon-btn icon-btn--install"
            onClick={onInstall}
            aria-label="Install KidsPlay app"
            title="Install KidsPlay on this device"
          >
            Install
          </button>
        ) : null}

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleFullscreen}
          aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          title={
            locked && fullscreen
              ? 'Child lock is on — unlock to exit fullscreen'
              : undefined
          }
        >
          {fullscreen ? 'Exit' : 'Full'}
        </button>

        <button
          type="button"
          className={`icon-btn icon-btn--parent${locked ? ' is-locked' : ''}`}
          onPointerDown={beginHold}
          onPointerUp={clearHold}
          onPointerLeave={clearHold}
          onPointerCancel={clearHold}
          aria-label={locked ? 'Hold to open parent unlock' : 'Open parent settings'}
        >
          {locked ? 'Lock' : 'Parent'}
          {locked && holdProgress > 0 ? (
            <span
              className="icon-btn__progress"
              style={{ transform: `scaleX(${holdProgress})` }}
              aria-hidden="true"
            />
          ) : null}
        </button>
      </div>
    </header>
  )
}
