# NEXUS OS — The last protocol

Playable React + TypeScript + Vite escape-room demo. All characters and events are fictional. No accounts, API keys, remote fonts, or backend required.

## 1. Start the demo

Open a terminal in this folder. Install Node.js 22.12+ (or 24+) if needed, then:

```sh
npm install
npm run dev
```

Open the local address printed by Vite. Use the boot screen's Enter investigation button (or skip the sequence).

## 2. Play

- Type `help` to see commands. `status` reports progress; `scan` reveals three evidence files. `clear` clears terminal output. Arrow keys recall commands.
- Read all three dossier tabs and identify the actual time of death.
- Enter six external room fragments. Sample answers appear in the demo hints so it is immediately playable.
- Submit `access HHMM` with the time of death to trigger containment. All six relays must be verified first.
- Reset session restarts the story and clears progress, while keeping your room configuration.

## 3. Configure previous rooms

Operator setup lets you change each room's name, hint, and accepted answer. Answers ignore letter case and surrounding spaces. Configuration persists in this browser; play progress intentionally resets on reload. Load demo clues restores sample values in the editor; save to apply them. Setup is a facilitator convenience, not a secure admin area.

## 4. Run offline

```sh
npm run build
npm run preview
```

Open http://127.0.0.1:4173 once and allow the service worker to finish installing. The production build caches its HTML, JavaScript and CSS for offline reloads on that same origin. Initial dependency installation needs internet. After installation, the local development server also runs without internet. Keep the local server running for the most reliable presentation. Opening index.html directly with file:// is not supported.

## Facilitator solution — spoilers

1. Run `scan`.
2. Verify: ATHENA, 17, ORION, ELIAS, 409, ECHO (in room order).
3. The biometric signal ends at 23:49; the medical report confirms this is the time of death. The emergency call at 23:52 is a distraction. Vale's door override contradicts the alibi.
4. Run `access 2349` (also accepts `access 23:49`).
5. Lockdown reveals Vale and secures the evidence. This ending does not operate real locks.

The timer records elapsed play time and does not impose a deadline. The intended short demonstration takes 5–10 minutes; the project scope is designed for a one-hour build/demo preparation window.

## Editing

`src/main.tsx` contains story content, default clues and game logic; `src/style.css` contains responsive styling. `npm run build` checks TypeScript and produces `dist/`. To refresh an already cached production version after edits, clear site data/service worker in browser tools, then reload online. Bump the cache version in `public/sw.js` when distributing updates.
