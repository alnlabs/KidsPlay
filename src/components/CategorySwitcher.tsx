import type { CSSProperties } from 'react'
import { CATEGORIES, type CategoryId } from '../data/categories'

type Props = {
  active: CategoryId
  onChange: (id: CategoryId) => void
}

export function CategorySwitcher({ active, onChange }: Props) {
  return (
    <nav className="category-switcher" aria-label="Sound categories">
      <div className="category-switcher__track" role="tablist">
        {CATEGORIES.map((cat) => {
          const isActive = cat.id === active
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`category-chip${isActive ? ' is-active' : ''}`}
              style={{ '--chip-accent': cat.accent } as CSSProperties}
              onClick={() => onChange(cat.id)}
            >
              <span className="category-chip__name">{cat.name}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
