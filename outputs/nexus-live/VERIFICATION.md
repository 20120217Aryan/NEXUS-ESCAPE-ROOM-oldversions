# Rebuild verification — 4 November 2026

## Completed

- 44 Python unit/API checks passed in the local environment. These cover game gates,
  local origin boundaries, RAG/answer protection, voice action parsing, hints,
  full conversation archive, team isolation, SQLite reload, stale notebook saves,
  operator configuration, timeout/ending, and engine startup retry/status.
- Real local HTTP/browser player journey passed: incorrect/correct entrance keys,
  boot, guide conversation, all files inspected, hints, notebook saves, wrong/right
  card, answer rejection/success, reload resume and durable event history.
- Operator browser checks passed against explicit API fixtures: searchable history,
  safe text rendering (including script-like team/chat text), timeline, CSV export,
  configuration, end session, team creation/handoff and mobile layout. The backend
  tests exercise real SQLite/API behavior for the corresponding operations.
- Screenshots inspected at 1440x1000 and390x844. No horizontal page overflow.
  Both palettes, document windows, success and timeout screens were captured.
- Additional browser checks verified keyboard opening/Escape for controls,
  reduced-motion preference, a simulated denied microphone permission, preservation
  of a typed question on a simulated503, and zero JavaScript page errors.
- Actual downloaded Qwen answered general questions through the app. First cold
  request took77.62s (43.91s load,32.18s prompt evaluation); next warm response took
  .58s before voice. Startup now prewarms the actual system prompt and displays
  initialization state. These are samples, not guaranteed latency.
- Actual Kokoro synthesis returned WAV (1.70s generation sample). Feeding that WAV
  to actual faster-whisper returned exactly 'Open the medical report.' in1.56s.
- Real generated speech reached browser playback and the face entered speaking
  state. A controlled amplitude-varying WAV separately verified RMS-driven mouth
  response and interruption. Timeout animation uses a fixture in browser tests;
  authoritative timeout handling is covered in backend tests.

## Artifacts

- retro-browser-results.json: live player checks and explicit fixture boundaries.
- retro-live-voice-results.json: actual model/speech/transcription samples.
- retro-lock.png, retro-desktop.png, retro-mobile.png: player layouts.
- retro-evidence.png, retro-amber.png: document and alternate palette.
- retro-success.png, retro-timeout.png: outcome screens.
- operator-desktop.png, operator-mobile.png: staff layouts.
- docs/SESSION_API.md and docs/openapi.json: local API contract.

## Remaining practical limits

Physical microphone/speaker placement and real room acoustics need rehearsal.
STT is English; there is no simultaneous speaking-over-NEXUS recognition. Typing
and manual controls remain available, and Stop voice interrupts playback. Facial
animation follows amplitude rather than phonemes. No physical lighting/door
hardware is connected. Operator controls are trusted local controls without a
separate staff password. Raw mic audio is not archived. The current case and
entrance values are rehearsal content; finalize the replacement room puzzle and
real clues before admitting players. Test teams are retained with verification
names in the archive. Model story accuracy is guarded but not guaranteed.

## Curved CRT visual revision

Added a full-screen convex glass treatment, thick worn bezel, reflected light,
scanlines, aged casing texture and period typography. Enlarged the CRT and
replaced the thin facial mesh with a broad raster portrait, shaded phosphor dots,
heavier brows and audio-reactive lips. Face drawing capped at30fps. Added a
spring-based depth-dot canvas with cursor lift and click impulses behind windows.
Reduced motion suppresses dot displacement and nonessential head movement.

Player browser regression passed after changes (gate, boot, chat, records, notes,
card, hints, answers, saved history, audio-driven face and outcomes). Desktop and
390px mobile screenshots inspected, no horizontal overflow and no page errors.
Pointer movement activated the depth field. Artifacts: curved-crt-desktop.png and
curved-crt-mobile.png. Backend behavior unchanged in this visual revision.
