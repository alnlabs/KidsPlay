import type { Category, KeyDef } from '../data/categories'
import { PlayKey } from './PlayKey'

type Props = {
  category: Category
  onPlay: (key: KeyDef) => void
}

export function Keyboard({ category, onPlay }: Props) {
  return (
    <section
      className="keyboard"
      aria-label={`${category.name} keys`}
      data-category={category.id}
    >
      <div className="keyboard__grid">
        {category.keys.map((key, i) => (
          <PlayKey key={key.id} keyDef={key} index={i} onPlay={onPlay} />
        ))}
      </div>
    </section>
  )
}
