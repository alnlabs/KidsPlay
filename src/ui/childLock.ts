const STORAGE_KEY = "kidsplay.childLock";
const PIN_KEY = "kidsplay.parentPin";
export const DEFAULT_PIN = "1234";

export type LockState = {
  locked: boolean;
};

export function getStoredPin(): string {
  return localStorage.getItem(PIN_KEY) ?? DEFAULT_PIN;
}

export function setStoredPin(pin: string): void {
  localStorage.setItem(PIN_KEY, pin);
}

export function isLocked(): boolean {
  return localStorage.getItem(STORAGE_KEY) === "1";
}

export function setLocked(locked: boolean): void {
  localStorage.setItem(STORAGE_KEY, locked ? "1" : "0");
}

/**
 * Child lock keeps kids in play mode:
 * - Blocks leaving fullscreen (re-enters when possible)
 * - Hides unlock behind a parent PIN pad (default 1234)
 * - Alternate unlock: long-press the lock badge for 3 seconds
 */
export class ChildLockController {
  private locked = isLocked();
  private listeners = new Set<(locked: boolean) => void>();
  private longPressTimer: number | null = null;
  private blockExit = false;

  constructor() {
    this.blockExit = this.locked;
  }

  get isLocked(): boolean {
    return this.locked;
  }

  subscribe(fn: (locked: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  lock(): void {
    this.locked = true;
    this.blockExit = true;
    setLocked(true);
    this.emit();
  }

  tryUnlockWithPin(pin: string): boolean {
    if (pin === getStoredPin()) {
      this.unlock();
      return true;
    }
    return false;
  }

  unlock(): void {
    this.locked = false;
    this.blockExit = false;
    setLocked(false);
    this.emit();
  }

  /** Long-press unlock gesture (3s) on the lock badge */
  startLongPressUnlock(onProgress: (ratio: number) => void, onDone: () => void): void {
    this.cancelLongPress();
    const start = performance.now();
    const DURATION = 3000;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / DURATION);
      onProgress(ratio);
      if (ratio >= 1) {
        this.longPressTimer = null;
        this.unlock();
        onDone();
        return;
      }
      this.longPressTimer = window.requestAnimationFrame(tick);
    };
    this.longPressTimer = window.requestAnimationFrame(tick);
  }

  cancelLongPress(): void {
    if (this.longPressTimer != null) {
      window.cancelAnimationFrame(this.longPressTimer);
      this.longPressTimer = null;
    }
  }

  /** When locked, try to stay immersive if the kid exits fullscreen */
  shouldReenterFullscreen(): boolean {
    return this.locked && this.blockExit;
  }

  private emit(): void {
    for (const fn of this.listeners) fn(this.locked);
  }
}

export const childLock = new ChildLockController();
