# KidsPlay

A mobile-first web app where kids tap big colorful keys and explore **different sound categories** — not just piano.

## Features

1. **Sound categories** — Piano, Xylo, Animals, Farm, Vehicles, Nature, Funny, Bells, Space, Drums  
2. **Play / pause** — each key has a transport control; starting one sound stops any other  
3. **Fullscreen** — immersive play on phones and tablets  
4. **Child lock** — parent PIN / hold-to-unlock so kids can’t easily leave  
5. **PWA** — installable on phones/tablets/desktops; works offline after the first visit  

Piano / Xylo / Bells / Space / Drums use live **Web Audio API** synths.  
Animals, Farm, Vehicles, Nature, and Funny play short **recorded** clips (Mixkit + Wikimedia Commons — see `public/sounds/ATTRIBUTION.md`).

## Quick start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## How to use

### Switch categories
Use the horizontal chip row under the **KidsPlay** title. Scroll sideways on mobile; tap a category to load a new sound set (this also stops the current sound).

### Play / pause
Tap a key to **play**. Tap the same key again to **pause**. Playing a different key stops the previous one so only one sound runs at a time.

### Install as an app (PWA)
On supported browsers, tap **Install** (top right) when it appears, or use the browser’s “Add to Home Screen / Install app” menu.  
After install, KidsPlay opens full-screen like a native app. Sound samples and the UI are cached for **offline** play after the first online load.

### Fullscreen
Tap **Full** in the top-right. Tap **Exit** to leave fullscreen.  
If child lock is on, exiting fullscreen opens the parent PIN gate instead.

### Child lock / unlock
- Tap **Parent** (when unlocked) to open the parent zone and turn lock on, or change the PIN.
- Default PIN: **`1234`**
- When locked, **hold Parent / Lock for ~2 seconds** to open the unlock dialog, then enter the PIN.
- Lock also soft-blocks browser Back while the tab is focused (does not override the OS home button).

## Deploy (Vercel)

This project is a **Vite** static app (not Next.js). `vercel.json` pins framework, build, and `dist` output.

```bash
npm i -g vercel
vercel login
vercel --prod
```

Or import `alnlabs/KidsPlay` at [vercel.com/new](https://vercel.com/new):

1. Framework Preset: **Vite** (or leave auto — `vercel.json` sets `"framework": "vite"`)
2. Build Command: `npm run build` (or `npm run vercel-build`)
3. Output Directory: `dist`
4. Production Branch: a branch that contains this app (merge the KidsPlay PR into `main`, or temporarily point Production Branch at the feature branch)

If the build log shows `next build` / `NEXT_NO_VERSION`, the project is still on the empty `main` initial commit or the Framework Preset is Next.js — switch branch/preset and redeploy.

## Stack

- Vite + React + TypeScript  
- Progressive Web App (`vite-plugin-pwa` + Workbox service worker)  
- Web Audio API synthesizers per category  
- CSS (no UI kit) — Fredoka + Nunito
