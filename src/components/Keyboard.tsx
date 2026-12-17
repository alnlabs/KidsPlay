import type { CSSProperties } from 'react'
import { voiceId, type Category, type KeyDef } from '../data/categories'
import { PlayKey } from './PlayKey'

type Props = {
  category: Category
  playingId: string | null
  onToggle: (key: KeyDef) => void
}

export function Keyboard({ category, playingId, onToggle }: Props) {
  const cols = 4
  const rows = Math.ceil(category.keys.length / cols)

  return (
    <section
      className="keyboard"
      aria-label={`${category.name} keys`}
      data-category={category.id}
      data-count={category.keys.length}
    >
      <div
        className="keyboard__grid"
        style={
          {
            '--cols': cols,
            '--rows': rows,
          } as CSSProperties
        }
      >
        {category.keys.map((key, i) => (
          <PlayKey
            key={key.id}
            keyDef={key}
            index={i}
            playing={playingId === voiceId(category.id, key.id)}
            onToggle={onToggle}
          />
        ))}
      </div>
    </section>
  )
}
