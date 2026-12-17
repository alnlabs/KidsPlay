import { useState } from 'react'
import { DEFAULT_PIN } from '../hooks/useChildLock'

type Props = {
  open: boolean
  locked: boolean
  onClose: () => void
  onLock: () => void
  onUnlock: (pin: string) => boolean
  onChangePin: (pin: string) => boolean
}

function GateForm({
  locked,
  onClose,
  onLock,
  onUnlock,
  onChangePin,
}: Omit<Props, 'open'>) {
  const [digits, setDigits] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'unlock' | 'setpin'>('unlock')
  const [newPin, setNewPin] = useState('')

  const submitUnlock = () => {
    if (onUnlock(digits)) {
      setDigits('')
      setError('')
    } else {
      setError('Wrong PIN. Try again.')
      setDigits('')
    }
  }

  const submitNewPin = () => {
    if (onChangePin(newPin)) {
      setError('')
      setMode('unlock')
      setNewPin('')
    } else {
      setError('PIN must be exactly 4 digits.')
    }
  }

  return (
    <>
      <h2 id="gate-title" className="gate__title">
        Parent zone
      </h2>
      <p className="gate__hint">
        Default unlock PIN is <strong>{DEFAULT_PIN}</strong>. When locked, kids stay in play —
        exiting fullscreen and the parent menu need this PIN.
      </p>

      {locked ? (
        mode === 'unlock' ? (
          <>
            <label className="gate__label" htmlFor="pin-input">
              Enter PIN to unlock
            </label>
            <input
              id="pin-input"
              className="gate__input"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={digits}
              onChange={(e) => setDigits(e.target.value.replace(/\D/g, '').slice(0, 4))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitUnlock()
              }}
            />
            {error ? <p className="gate__error">{error}</p> : null}
            <div className="gate__actions">
              <button type="button" className="btn btn--primary" onClick={submitUnlock}>
                Unlock
              </button>
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <label className="gate__label" htmlFor="new-pin">
              New 4-digit PIN
            </label>
            <input
              id="new-pin"
              className="gate__input"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            />
            {error ? <p className="gate__error">{error}</p> : null}
            <div className="gate__actions">
              <button type="button" className="btn btn--primary" onClick={submitNewPin}>
                Save PIN
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  setMode('unlock')
                  setError('')
                }}
              >
                Back
              </button>
            </div>
          </>
        )
      ) : (
        <>
          <p className="gate__body">
            Child lock keeps play immersive: kids can switch sounds and tap keys, but leaving
            fullscreen or opening this menu requires the parent PIN.
          </p>
          {mode === 'setpin' ? (
            <>
              <label className="gate__label" htmlFor="new-pin-unlocked">
                New 4-digit PIN
              </label>
              <input
                id="new-pin-unlocked"
                className="gate__input"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              />
              {error ? <p className="gate__error">{error}</p> : null}
              <div className="gate__actions">
                <button type="button" className="btn btn--primary" onClick={submitNewPin}>
                  Save PIN
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => {
                    setMode('unlock')
                    setError('')
                  }}
                >
                  Back
                </button>
              </div>
            </>
          ) : (
            <div className="gate__actions">
              <button type="button" className="btn btn--primary" onClick={onLock}>
                Turn on child lock
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setMode('setpin')}
              >
                Change PIN
              </button>
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Close
              </button>
            </div>
          )}
        </>
      )}
    </>
  )
}

export function ParentGate({
  open,
  locked,
  onClose,
  onLock,
  onUnlock,
  onChangePin,
}: Props) {
  if (!open) return null

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <button type="button" className="gate__backdrop" aria-label="Close" onClick={onClose} />
      <div className="gate__panel">
        <GateForm
          locked={locked}
          onClose={onClose}
          onLock={onLock}
          onUnlock={onUnlock}
          onChangePin={onChangePin}
        />
      </div>
    </div>
  )
}
