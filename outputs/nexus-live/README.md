# NEXUS / Lazarus research workstation

A fully local escape-room workstation: retro desktop, projected 3D phosphor face,
local Qwen conversation, local voice, two-key entrance and a durable team archive.

## Open it

Double-click **start-nexus.cmd** in this folder. Keep the server window open.
Player screen: **http://127.0.0.1:4180/**
Operator desk: **http://127.0.0.1:4180/operator**

The existing installation uses the Python environment and downloaded voice models
in the workspace's **work/** folder, two directories above this project. Keep that
folder with this installation. Ollama must have **qwen2.5-coder:7b** installed.
No remote fonts, scripts or services are required during gameplay.

## Run a team

1. Open the operator desk, enter a team name and player count, and choose **Create
   team & open PC**. Previous teams remain saved. A player can also enter a team name
   directly on the locked screen (player count defaults to one).
2. Enter both entrance keys. Rehearsal defaults are **ATHENA** and **409**; these
   are placeholders, not finalized clues. Set the actual values/labels in
   **Operator → Room setup**. Keys ignore case and surrounding whitespace.
3. Access starts the ten-minute clock and the NEXUS boot sequence. Continuing past
   the animation does not reset the timer.
4. Read the three case files and choose **Mark as read** for each. File windows can
   be dragged by their title bars and remain open while talking/typing.
5. Enter **REWIND** in the card reader (or your configured doorstep card word).
   This restores a continuity note. The recovery card is required before solving.
6. Type a question, or enable the microphone and allow browser access. Speech is
   transcribed on this laptop. NEXUS listens between its own replies. Typing can
   interrupt a pending reply; **Stop voice** cancels it explicitly.
7. Use the files to establish the time of death and verify it in HH:MM format.
   The current playable rehearsal answer is **23:49**. A replacement final-room
   puzzle has not yet been approved; this redesign does not invent a new culprit.
8. Success/timeout archives the outcome. Open the operator desk for the next team.
   Reloading resumes the same team, not a new login.

Supported typed/spoken actions include “open the medical report”, “enter [time]”,
“submit my answer”, “close the record”, and “add a note that…”. Filling a time does
not submit it. Model prose cannot execute actions or bypass the answer checks.

## Appearance and sound

**Amber / Phosphor** changes between charcoal/amber and warm-grey/green palettes.
The original face uses locally generated perspective geometry, idle motion, eye
blinks and pointer tracking. Its jaw/lips follow measured playback audio energy;
it is amplitude-based animation, not phoneme-perfect lip sync. CRT effects are
confined to the monitor so evidence remains readable. Reduced-motion preference
limits decorative movement.

**Controls** adjusts overall, voice, ambience and button volumes, spoken replies,
background ducking, voice engine, response length and microphone thresholds/pause.
Settings persist in this browser. Ambience starts after the first interaction,
as required by browser audio rules. Zero mutes a channel.

Kokoro is the default local TTS, faster-whisper base.en is English STT, Qwen runs
through Ollama. WhisperSpeech remains an optional slower voice. RAG filters the
canonical case records before model generation. Text remains usable if voice or
Ollama fails. General questions go to Qwen; common game commands/help are immediate.

## Saved team data

The database is **data/nexus.sqlite3** inside this folder. Back up that file while
NEXUS is stopped. Set **NEXUS_DATABASE** to an alternate path before starting if
needed. Never delete the database when resetting for the next team.

Every team has an independent ID, timer, inspected records, notes, card status and
model context. Timestamped activity includes entrance/final-answer attempts, file
inspection, hints, all player messages and NEXUS replies, voice transcriptions,
voice preparation/playback events, notes and technical failures. Short model
context does not truncate the permanent conversation archive. Raw microphone
recordings are not stored. Not every mouse movement is recorded.

The operator desk supports searching teams, reading complete activity timelines,
reopening sessions, ending unfinished games, full JSON exports and CSV results.
Operator controls trust the person using this laptop; there is no separate operator
password. Use the player screen during play and keep the operator page under staff
control. The service binds to loopback and rejects other Host/Origin values.

## Technical layout

- **frontend/index.html**, **retro.css**, **retro.js**: rebuilt player desktop.
- **frontend/retro-face.js**: original projected face with actual audio response.
- **frontend/operator.***: staff archive and room configuration.
- **backend/**: FastAPI, SQLite archive, authoritative game state, RAG/voice.
- **story/access.json**: initial rehearsal access values; operator edits persist
  in SQLite. **story/evidence.json** and **frontend/evidence-data.js** hold the
  current synchronized evidence. **story/knowledge.json** holds retrieval context.
- **docs/SESSION_API.md**, **docs/openapi.json**: local API contract.
- **docs/retro-design.md**: design constraints and target viewports.
- **frontend/legacy/index-before-retro.html** and old assets: retained reference.

Manual start from this folder:

```powershell
& '../../work/voice-env/Scripts/python.exe' -m uvicorn backend.app:app --host 127.0.0.1 --port 4180 --no-access-log
```

Backend verification:

```powershell
& '../../work/voice-env/Scripts/python.exe' -m unittest discover -s tests -v
```

See **VERIFICATION.md** for checks and remaining limitations. Hardware lighting and
physical door locks are not connected. Live room microphone acoustics still need
an on-site rehearsal. A model can still make unsupported claims despite retrieval
and solution guards; the server alone verifies game completion.
