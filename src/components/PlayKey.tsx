import { useRef, type CSSProperties, type PointerEvent } from 'react'
import type { KeyDef } from '../data/categories'

type Props = {
  keyDef: KeyDef
  index: number
  playing: boolean
  onToggle: (key: KeyDef) => void
}

export function PlayKey({ keyDef, index, playing, onToggle }: Props) {
  const pressed = useRef(false)

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    pressed.current = true
    e.currentTarget.classList.add('is-pressed')
    onToggle(keyDef)
  }

  const release = (e: PointerEvent<HTMLButtonElement>) => {
    pressed.current = false
    e.currentTarget.classList.remove('is-pressed')
  }

  return (
    <button
      type="button"
      className={`play-key${playing ? ' is-playing' : ''}`}
      style={
        {
          '--key-color': keyDef.color,
          '--key-delay': `${index * 40}ms`,
        } as CSSProperties
      }
      aria-label={`${playing ? 'Pause' : 'Play'} ${keyDef.label}${keyDef.caption ? `, ${keyDef.caption}` : ''}`}
      aria-pressed={playing}
      onPointerDown={onPointerDown}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={(e) => {
        if (pressed.current) release(e)
      }}
    >
      <span className="play-key__transport" aria-hidden="true">
        {playing ? <span className="icon-pause" /> : <span className="icon-play" />}
      </span>
      <span className="play-key__label">{keyDef.label}</span>
      {keyDef.caption ? <span className="play-key__caption">{keyDef.caption}</span> : null}
    </button>
  )
}
