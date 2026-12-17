import {
  getCategory,
  SOUND_CATEGORIES,
  type SoundCategoryId,
} from "../audio/categories";
import { audioEngine } from "../audio/engine";
import { childLock } from "./childLock";
import {
  enterFullscreen,
  isFullscreen,
  onFullscreenChange,
  toggleFullscreen,
} from "./fullscreen";
import { KeyboardView } from "./keyboard";

const CATEGORY_STORAGE = "kidsplay.category";

export function mountApp(root: HTMLElement): void {
  const saved = (localStorage.getItem(CATEGORY_STORAGE) as SoundCategoryId | null) ?? "piano";
  let category = getCategory(
    SOUND_CATEGORIES.some((c) => c.id === saved) ? saved : "piano",
  );
  audioEngine.setCategory(category.id);

  root.innerHTML = `
    <div class="shell" data-locked="false">
      <header class="topbar">
        <div class="brand">
          <span class="brand__mark" aria-hidden="true"></span>
          <h1 class="brand__name">KidsPlay</h1>
        </div>
        <div class="topbar__actions">
          <button type="button" class="icon-btn" data-action="fullscreen" aria-label="Fullscreen" title="Fullscreen">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M7 14H5v5h5v-2H7v-3zm0-4h2V7h3V5H5v5h2zm10 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>
          </button>
          <button type="button" class="icon-btn" data-action="lock" aria-label="Child lock" title="Child lock">
            <svg class="icon-lock" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M17 8h-1V6a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-7-2a2 2 0 0 1 4 0v2h-4V6zm3 10.7a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4z"/></svg>
          </button>
        </div>
      </header>

      <p class="tagline">Tap a sound world, then play the big keys</p>

      <nav class="categories" aria-label="Sound categories"></nav>

      <div class="stage"></div>

      <footer class="hint">
        <span data-role="hint-text">Parents: lock icon locks play · unlock with PIN or hold Locked badge 3s</span>
      </footer>

      <div class="lock-badge" data-role="lock-badge" hidden>
        <div class="lock-badge__ring" data-role="lock-progress"></div>
        <span>Locked</span>
      </div>

      <div class="modal" data-role="pin-modal" hidden>
        <div class="modal__card" role="dialog" aria-modal="true" aria-labelledby="pin-title">
          <h2 id="pin-title">Parent unlock</h2>
          <p>Enter the parent PIN to leave lock mode.</p>
          <div class="pin-display" data-role="pin-display" aria-live="polite"></div>
          <div class="pin-pad" data-role="pin-pad"></div>
          <p class="modal__error" data-role="pin-error" hidden>Wrong PIN — try again</p>
          <button type="button" class="text-btn" data-action="close-pin">Cancel</button>
          <p class="modal__help">Default PIN is 1234 · or long-press the Locked badge for 3 seconds.</p>
        </div>
      </div>
    </div>
  `;

  const shell = root.querySelector(".shell") as HTMLElement;
  const categoriesEl = root.querySelector(".categories") as HTMLElement;
  const stage = root.querySelector(".stage") as HTMLElement;
  const lockBadge = root.querySelector('[data-role="lock-badge"]') as HTMLElement;
  const pinModal = root.querySelector('[data-role="pin-modal"]') as HTMLElement;
  const pinDisplay = root.querySelector('[data-role="pin-display"]') as HTMLElement;
  const pinPad = root.querySelector('[data-role="pin-pad"]') as HTMLElement;
  const pinError = root.querySelector('[data-role="pin-error"]') as HTMLElement;
  const progress = root.querySelector('[data-role="lock-progress"]') as HTMLElement;
  const fullscreenBtn = root.querySelector('[data-action="fullscreen"]') as HTMLButtonElement;
  const lockBtn = root.querySelector('[data-action="lock"]') as HTMLButtonElement;

  const keyboard = new KeyboardView(category);
  stage.appendChild(keyboard.root);

  // Category switcher
  for (const cat of SOUND_CATEGORIES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cat-btn";
    btn.dataset.id = cat.id;
    btn.style.setProperty("--cat-accent", cat.accent);
    btn.innerHTML = `<span class="cat-btn__dot"></span><span class="cat-btn__label">${cat.label}</span><span class="cat-btn__blurb">${cat.blurb}</span>`;
    btn.setAttribute("aria-pressed", cat.id === category.id ? "true" : "false");
    categoriesEl.appendChild(btn);
  }

  function selectCategory(id: SoundCategoryId): void {
    category = getCategory(id);
    audioEngine.setCategory(id);
    localStorage.setItem(CATEGORY_STORAGE, id);
    keyboard.setCategory(category);
    shell.style.setProperty("--accent", category.accent);
    shell.style.setProperty("--accent-soft", category.accentSoft);
    shell.dataset.category = id;

    categoriesEl.querySelectorAll(".cat-btn").forEach((el) => {
      const active = (el as HTMLElement).dataset.id === id;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", active ? "true" : "false");
    });

    // Motion: stage pulse on switch
    stage.classList.remove("stage--swap");
    void stage.offsetWidth;
    stage.classList.add("stage--swap");
  }

  selectCategory(category.id);

  categoriesEl.addEventListener("click", (e) => {
    if (childLock.isLocked) return;
    const btn = (e.target as HTMLElement).closest(".cat-btn") as HTMLElement | null;
    if (!btn?.dataset.id) return;
    void audioEngine.resume();
    selectCategory(btn.dataset.id as SoundCategoryId);
  });

  // Fullscreen
  fullscreenBtn.addEventListener("click", async () => {
    void audioEngine.resume();
    try {
      await toggleFullscreen(document.documentElement);
    } catch {
      /* user gesture / browser policy */
    }
    syncFullscreenUi();
  });

  function syncFullscreenUi(): void {
    const on = isFullscreen();
    fullscreenBtn.classList.toggle("is-on", on);
    fullscreenBtn.setAttribute("aria-pressed", on ? "true" : "false");
    shell.classList.toggle("is-fullscreen", on);
  }

  onFullscreenChange(() => {
    syncFullscreenUi();
    if (!isFullscreen() && childLock.shouldReenterFullscreen()) {
      // Soft re-enter after a short beat so the kid stays immersed
      window.setTimeout(() => {
        if (childLock.shouldReenterFullscreen() && !isFullscreen()) {
          void enterFullscreen(document.documentElement).catch(() => undefined);
        }
      }, 250);
    }
  });

  // PIN pad state must exist before syncLockUi (which may close the modal)
  let pinBuffer = "";

  function renderPin(): void {
    pinDisplay.textContent = "●".repeat(pinBuffer.length).padEnd(4, "○");
  }

  function openPinModal(): void {
    pinBuffer = "";
    pinError.hidden = true;
    renderPin();
    pinModal.hidden = false;
  }

  function closePinModal(): void {
    pinModal.hidden = true;
    pinBuffer = "";
    pinError.hidden = true;
  }

  // Child lock
  function syncLockUi(): void {
    const locked = childLock.isLocked;
    shell.dataset.locked = locked ? "true" : "false";
    lockBtn.classList.toggle("is-on", locked);
    lockBadge.hidden = !locked;
    categoriesEl.classList.toggle("is-disabled", locked);
    categoriesEl.setAttribute("aria-disabled", locked ? "true" : "false");
    if (!locked) closePinModal();
  }

  lockBtn.addEventListener("click", async () => {
    void audioEngine.resume();
    if (childLock.isLocked) {
      openPinModal();
      return;
    }
    childLock.lock();
    syncLockUi();
    if (!isFullscreen()) {
      try {
        await enterFullscreen(document.documentElement);
      } catch {
        /* optional */
      }
    }
  });

  childLock.subscribe(() => syncLockUi());
  syncLockUi();
  syncFullscreenUi();

  // Long-press unlock on badge
  const startUnlockPress = (e: Event) => {
    e.preventDefault();
    childLock.startLongPressUnlock(
      (ratio) => {
        progress.style.setProperty("--progress", String(ratio));
        lockBadge.classList.add("is-holding");
      },
      () => {
        progress.style.setProperty("--progress", "0");
        lockBadge.classList.remove("is-holding");
        syncLockUi();
      },
    );
  };
  const endUnlockPress = () => {
    childLock.cancelLongPress();
    progress.style.setProperty("--progress", "0");
    lockBadge.classList.remove("is-holding");
  };

  lockBadge.addEventListener("pointerdown", startUnlockPress);
  lockBadge.addEventListener("pointerup", endUnlockPress);
  lockBadge.addEventListener("pointerleave", endUnlockPress);
  lockBadge.addEventListener("pointercancel", endUnlockPress);

  pinPad.innerHTML = "";
  for (const digit of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "ok"]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pin-key";
    btn.dataset.digit = digit;
    btn.textContent =
      digit === "clear" ? "Clear" : digit === "ok" ? "Unlock" : digit;
    if (digit === "clear" || digit === "ok") btn.classList.add("pin-key--wide");
    pinPad.appendChild(btn);
  }

  pinPad.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest(".pin-key") as HTMLElement | null;
    if (!btn) return;
    const d = btn.dataset.digit!;
    pinError.hidden = true;
    if (d === "clear") {
      pinBuffer = "";
      renderPin();
      return;
    }
    if (d === "ok") {
      if (childLock.tryUnlockWithPin(pinBuffer)) {
        syncLockUi();
      } else {
        pinError.hidden = false;
        pinBuffer = "";
        renderPin();
        pinModal.querySelector(".modal__card")?.classList.remove("shake");
        void (pinModal.querySelector(".modal__card") as HTMLElement).offsetWidth;
        pinModal.querySelector(".modal__card")?.classList.add("shake");
      }
      return;
    }
    if (pinBuffer.length >= 4) return;
    pinBuffer += d;
    renderPin();
    if (pinBuffer.length === 4) {
      if (childLock.tryUnlockWithPin(pinBuffer)) {
        syncLockUi();
      } else {
        pinError.hidden = false;
        pinBuffer = "";
        renderPin();
        pinModal.querySelector(".modal__card")?.classList.add("shake");
      }
    }
  });

  root.querySelector('[data-action="close-pin"]')?.addEventListener("click", closePinModal);

  // Unlock audio on first interaction anywhere
  const unlockAudio = () => {
    void audioEngine.resume();
    window.removeEventListener("pointerdown", unlockAudio);
  };
  window.addEventListener("pointerdown", unlockAudio);
}
