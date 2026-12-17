# KidsPlay

A mobile-first web app where kids tap big colorful keys and explore **different sound categories** — not just piano.

## Features

1. **Sound categories** — Piano, Xylophone, Animals, Bells, Space synth, Drums  
2. **Fullscreen** — immersive play on phones and tablets  
3. **Child lock** — parent PIN / hold-to-unlock so kids can’t easily leave  

Sounds are generated live with the **Web Audio API** (no large sample packs).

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
Use the horizontal chip row under the **KidsPlay** title. Scroll sideways on mobile; tap a category to hear a new instrument set.

### Fullscreen
Tap **Full** in the top-right. Tap **Exit** to leave fullscreen.  
If child lock is on, exiting fullscreen opens the parent PIN gate instead.

### Child lock / unlock
- Tap **Parent** (when unlocked) to open the parent zone and turn lock on, or change the PIN.
- Default PIN: **`1234`**
- When locked, **hold Parent / Lock for ~2 seconds** to open the unlock dialog, then enter the PIN.
- Lock also soft-blocks browser Back while the tab is focused (does not override the OS home button).

## Deploy (Vercel)

This project is a static Vite app. From a machine logged into Vercel:

```bash
npm i -g vercel
vercel          # preview
vercel --prod   # production
```

Or connect the GitHub repo at [vercel.com/new](https://vercel.com/new) and import `alnlabs/KidsPlay`.  
`vercel.json` rewrites all routes to `index.html`.

## Stack

- Vite + React + TypeScript  
- Web Audio API synthesizers per category  
- CSS (no UI kit) — Fredoka + Nunito
