import { useCallback, useState } from 'react'
import { CategorySwitcher } from './components/CategorySwitcher'
import { Keyboard } from './components/Keyboard'
import { ParentGate } from './components/ParentGate'
import { TopBar } from './components/TopBar'
import { getCategory, type CategoryId, type KeyDef } from './data/categories'
import { useAudioEngine } from './hooks/useAudioEngine'
import { useChildLock } from './hooks/useChildLock'
import { useFullscreen } from './hooks/useFullscreen'
import { usePwaInstall } from './hooks/usePwaInstall'
import './App.css'

export default function App() {
  const [categoryId, setCategoryId] = useState<CategoryId>('piano')
  const category = getCategory(categoryId)
  const { unlock, toggle, stopAll, playingId } = useAudioEngine()
  const childLock = useChildLock()
  const fullscreen = useFullscreen(childLock.enabled)
  const pwa = usePwaInstall()

  const onToggleKey = useCallback(
    (key: KeyDef) => {
      void toggle(categoryId, key)
    },
    [categoryId, toggle],
  )

  const onToggleFullscreen = useCallback(() => {
    void unlock()
    if (fullscreen.active && childLock.enabled) {
      childLock.openGate()
      return
    }
    void fullscreen.toggle()
  }, [childLock, fullscreen, unlock])

  return (
    <div className={`app${fullscreen.active ? ' is-fullscreen' : ''}${childLock.enabled ? ' is-locked' : ''}`}>
      <div className="app__atmosphere" aria-hidden="true" />
      <div className="app__shell">
        <TopBar
          categoryName={category.name}
          categoryBlurb={category.blurb}
          fullscreen={fullscreen.active}
          locked={childLock.enabled}
          canInstall={pwa.canInstall}
          onInstall={() => {
            void pwa.install()
          }}
          onToggleFullscreen={onToggleFullscreen}
          onOpenParent={childLock.openGate}
        />

        <CategorySwitcher
          active={categoryId}
          onChange={(id) => {
            stopAll()
            void unlock()
            setCategoryId(id)
          }}
        />

        <Keyboard category={category} playingId={playingId} onToggle={onToggleKey} />

        <footer className="app__footer">
          <p>Tap play on a key. Tap again to pause. Only one sound at a time.</p>
        </footer>
      </div>

      <ParentGate
        open={childLock.gateOpen}
        locked={childLock.enabled}
        onClose={childLock.closeGate}
        onLock={() => {
          childLock.lock()
          void fullscreen.enter()
        }}
        onUnlock={childLock.unlockWithPin}
        onChangePin={childLock.changePin}
      />
    </div>
  )
}
