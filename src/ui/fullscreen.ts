export function isFullscreen(): boolean {
  return Boolean(
    document.fullscreenElement ||
      (document as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement,
  );
}

export async function enterFullscreen(el: HTMLElement = document.documentElement): Promise<void> {
  const anyEl = el as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  if (el.requestFullscreen) {
    await el.requestFullscreen();
  } else if (anyEl.webkitRequestFullscreen) {
    await anyEl.webkitRequestFullscreen();
  }
}

export async function exitFullscreen(): Promise<void> {
  const doc = document as Document & {
    webkitExitFullscreen?: () => Promise<void> | void;
  };
  if (document.exitFullscreen) {
    await document.exitFullscreen();
  } else if (doc.webkitExitFullscreen) {
    await doc.webkitExitFullscreen();
  }
}

export async function toggleFullscreen(el: HTMLElement = document.documentElement): Promise<boolean> {
  if (isFullscreen()) {
    await exitFullscreen();
    return false;
  }
  await enterFullscreen(el);
  return true;
}

export function onFullscreenChange(handler: () => void): () => void {
  const events = ["fullscreenchange", "webkitfullscreenchange"] as const;
  for (const e of events) document.addEventListener(e, handler);
  return () => {
    for (const e of events) document.removeEventListener(e, handler);
  };
}
