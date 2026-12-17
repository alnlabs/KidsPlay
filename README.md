# KidsPlay

Mobile-first sound playground for kids — big touch keys, fun instrument categories, fullscreen play, and a parent child-lock.

## Features

1. **Sound categories** (Web Audio API, low latency): Piano, Xylophone, Animals, Bells, Space, Drums
2. **Fullscreen** immersive mode for phones and tablets
3. **Child lock** so kids cannot easily leave play mode

## Quick start

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## How to use

### Switch categories

Tap a category chip in the horizontal switcher (Piano, Xylo, Animals, Bells, Space, Drums).  
Each world uses a distinct Web Audio synth. Animals and Drums map every key to a different voice.

Category switching is disabled while child lock is on.

### Fullscreen

Tap the expand icon in the top-right. Tap again to exit (when unlocked).

### Child lock / unlock

**Lock:** tap the lock icon. The app enters lock mode (and tries to go fullscreen). Category switching and exiting fullscreen are restricted.

**Unlock (pick one):**

1. **PIN** — tap the lock icon again and enter the parent PIN. Default PIN: `1234`
2. **Gesture** — press and hold the floating **Locked** badge for **3 seconds** until the ring fills

The unlock hint is shown in the footer when unlocked.

## Deploy to Vercel

The app is a static Vite site (`dist/` after `npm run build`). `vercel.json` is included.

### Option A — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel          # preview
vercel --prod   # production
```

If you are not logged in, you can still ship a temporary anonymous deploy and claim it:

```bash
npx vercel deploy --temporary --yes --prod
```

Open the printed **claim URL** in a browser while signed into Vercel to keep the deployment. Temporary anonymous URLs expire (~60 minutes) until claimed.

### Option B — GitHub integration

1. Open [vercel.com/new](https://vercel.com/new)
2. Import `alnlabs/KidsPlay`
3. Framework preset: **Vite** (or Other)
4. Build command: `npm run build`
5. Output directory: `dist`
6. Deploy

No environment variables are required.

## Architecture

```
src/
  audio/          # Web Audio engine + category synths
  ui/             # Keyboard, fullscreen, child lock, app shell
  styles.css      # Mobile-first layout & motion
  main.ts
```

Sounds are synthesized at play time (no sample packs) for a small bundle and instant category switching.
