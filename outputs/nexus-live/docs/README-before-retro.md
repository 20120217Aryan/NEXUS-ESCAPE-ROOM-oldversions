# NEXUS — Local conversational escape room

This is the live AI version of the separate NEXUS voice project. The earlier React demo and standalone design mockup remain intact.

Open **http://127.0.0.1:4180/** while the local service is running. For future sessions, double-click **start-nexus.cmd**. Keep its server window open while playing. Ollama must be available with **qwen2.5-coder:7b** downloaded.

## Play and talk

1. Click **Activate NEXUS**. The server starts the ten-minute investigation.
2. Type a question under **Ask NEXUS**. Qwen generates a real reply from the story context and conversation history. Text appears before the local spoken response.
3. Inspect evidence while NEXUS is thinking or speaking. The game shares inspected records and progress with the local dialogue service.
4. To speak, click **Enable microphone** and grant permission in your browser. It listens for a spoken phrase, waits for a short silence, transcribes locally, and sends the question to Qwen.
5. Microphone capture is suppressed while NEXUS is speaking or generating a reply, to reduce the risk of it hearing itself. It resumes between replies. Typing and manual puzzle controls continue to work.
6. **Skip line** also cancels a pending reply. Restart clears the conversation and creates a fresh server session. Timeout stops microphone capture and discards pending replies before the collapse.

## Voice actions and central workspace

NEXUS occupies roughly 70% of the desktop workspace. Evidence and the answer field are on the left; mission progress, hints and notes are on the right. On smaller screens, NEXUS comes first and the supporting panels move below it. The microphone control is near the top of the central panel. The small **Controls** button in the header opens sound and AI settings.

## Clearer evidence and hints

The security log shows a four-event timeline. The medical report explains which event marks death, and Vale's statement separates the alibi question from the time-of-death task. Each record includes **What this tells you**, a full readable report and a next-step button. Read all three full records before verifying a time in 24-hour HH:MM format.

**Get a gentle hint** first directs you to missing records. After reading the security log and medical report, three progressively clearer hints explain how to connect them without stating the numeric answer. Asking NEXUS for a hint uses the same guidance. These hints run locally without waiting for Qwen. The interface and retrieved evidence share the same canonical records in `story/evidence.json`; `frontend/evidence-data.js` is the browser copy and must be kept in sync when editing the story.

## Controls

- **Sound:** overall, NEXUS voice, background ambience, and buttons/effects volume; spoken replies on/off; automatic background lowering during speech; voice and button sound tests. Zero mutes a channel. Volume changes apply smoothly during playback.
- **AI & voice:** local engine connection check, reply length, reply variation, available voice engines, and microphone speech threshold. Lower thresholds detect quieter speech; higher thresholds reject more room noise. Reply length and variation affect the next Qwen reply; deterministic game commands and hints retain their defined behavior.
- Preferences stay in this browser across reloads. **Reset controls** restores defaults while preserving the current investigation. **Restart investigation** resets game progress and hints while preserving preferences. The countdown continues while Controls is open; Escape closes it.

After enabling the microphone, you can say:

- **“Enter [your time]”** or **“My answer is [your time]”** to fill the time field. Hours and minutes can be spoken as words, clock digits or four digits.
- **“Submit my answer”** to verify the current field, or **“Submit [your time]”** to enter and verify in one explicit command. The usual server checks still apply.
- **“Open the medical report”**, **“Open the security log”**, or **“Open Vale’s statement”** to inspect a record.
- **“Close the record”** to return to NEXUS.
- **“Add a note that [your observation]”** to append an observation to the notebook.

These commands also work when typed into Ask NEXUS. Ordinary questions continue to use Qwen. Filling a time does not submit it. Questions such as “Would this time be correct?” do not change the field. Recognized commands are parsed by a limited local controller; model-generated prose is never executed as an interface command. Ambiguous or invalid times prompt for clearer input rather than filling a guessed value.

No physical microphone was accessed during automated verification; the end-to-end speech test uses a synthetic microphone recording. Your room microphone, noise, accents and speaker placement still need a live test. Headphones help when testing near the laptop. Adjust the speech threshold under **Controls → AI & voice** if quiet questions are missed or background noise triggers recording. Current transcription is English-only.

## Voice engines

**Kokoro** is the default. It uses a local INT8 model and the `af_heart` voice. Arbitrary Qwen replies are synthesized live; fixed activation, success and timeout lines remain prerecorded for predictable cues.

**WhisperSpeech** is available under **Controls → AI & voice**, using a tiny English/Polish model pair on CPU. It was tested successfully with cached assets and no Hugging Face network access. It is significantly slower on this laptop, so it remains experimental rather than the default. The voice-engine selector affects generated replies; fixed game cues keep their recorded voice.

See [measured comparison](voice-comparison.json), [Kokoro sample](kokoro-comparison.wav) and [WhisperSpeech sample](whisperspeech-comparison.wav). Timings vary with CPU load; these measurements are examples, not latency guarantees. New recordings are cached locally for repeat requests.

## Faster replies and more conversation

There is no artificial cooldown between typed questions. A new question or Skip line interrupts the current browser turn. The microphone waits **350 ms** after speech before sending it (previously 750 ms); change **Pause before sending speech** in Controls if natural pauses are being cut off. Zero is unsuitable for detecting the end of a spoken sentence.

At startup the app now actually loads and exercises Kokoro, warms local transcription, and preloads Qwen concurrently. A previously cached warm-up recording did not load the voice engine. Qwen is kept in memory with Ollama `keep_alive=-1` to avoid idle reloads; this continues to occupy GPU memory until Ollama unloads/stops the model. Short replies are the default; detailed explanations remain available in Controls.

Validated text appears immediately after the model response. Kokoro speech is prepared in short chunks, starting with the first sentence or phrase, with one chunk prepared ahead during playback. No application pause is inserted between chunks, and Kokoro’s optional added sentence/clause pauses are disabled. Natural voice prosody remains. Cancellation discards queued browser playback; a synthesis already running on the server can still finish and enter the cache. Very short chunks can make phrasing less seamless than generating a whole paragraph.

**Things you can ask NEXUS** below the message field offers 20 prompts across investigation, workspace help and conversation. Common objective, timer, progress, command, microphone and sound questions use immediate local answers; other questions use real Qwen. NEXUS can now answer general knowledge questions and chat without forcing everything back to the puzzle. It has no live internet information. Additional case reasoning passages remain gated by inspected records.

Controls → AI & voice shows measured text and first-voice latency for the last reply. Current samples are in [latency results](latency-results.json); hardware load, reply length, cold startup and voice choice affect timing. Kokoro remains the faster default than the experimental WhisperSpeech trial. For another speed/quality tradeoff, a smaller general-purpose model such as [qwen2.5:3b](https://ollama.com/library/qwen2.5:3b) can be downloaded separately and benchmarked; its performance here has not been measured. The launcher respects an existing `NEXUS_MODEL` environment variable. No additional language model was downloaded or substituted during this update.

## What is local

- Website, animations, ambience and interface effects.
- Qwen inference through Ollama on this laptop.
- A small BM25-style story retrieval index, filtered by inspected evidence before ranking. An embedding service or vector database is unnecessary for these five short documents.
- Live Kokoro synthesis, optional WhisperSpeech synthesis and faster-whisper transcription.
- Server-owned timer, record inspection, answer verification and session history.

Runtime makes no intended external service calls. Internet is required only for initial package/model setup. The browser app uses no remotely hosted scripts, fonts or assets.

## Files and setup

`frontend/` contains the website and live adapter. `backend/` contains the local service. `story/knowledge.json` contains editable retrieval facts and unlock rules. `tests/` checks the server and story gates.

The current installation shares the prepared Python environment and model files in this workspace’s **work/** folder, two directories above this project. Keep that folder when using this installation. `setup.ps1` can recreate the default environment and download the default voice/transcription models if needed; it requires Python 3.12 and internet. It does not recreate the optional WhisperSpeech environment.

Start manually from this project directory if desired:

```powershell
& '../../work/voice-env/Scripts/python.exe' -m uvicorn backend.app:app --host 127.0.0.1 --port 4180
```

The service binds only to the laptop. It is a prototype, not a hosted multi-user service. Sessions and conversation history live in memory; restart of the service clears them. Generated audio caches and logs live in the workspace’s **work/nexus-live-runtime/** directory. Microphone recordings are decoded in memory rather than saved.

## Accuracy and limitations

The installed model is coding-oriented. It can make unsupported story claims despite retrieved context. The app withholds known forms of the unsolved answer and replaces a known unsupported sensor inference, but this is not a guarantee against every hallucination or prompt attack. Test the narrative before running it with players. The model has no tools that can change the timer, solve the game or operate hardware.

Current voice mode listens between turns; interrupting NEXUS by speaking over it is not implemented. Use **Skip line** or type a new question. Speech generation may take several seconds, especially with WhisperSpeech; text stays available throughout. No physical lighting or locks are connected.

## Verification

Run the backend checks from this folder:

```powershell
& '../../work/voice-env/Scripts/python.exe' -m unittest discover -s tests -v
```

See [verification results](VERIFICATION.md) for the tested paths and practical limits.

## Upstream projects

[Ollama](https://docs.ollama.com/api/chat), [Kokoro ONNX](https://github.com/thewh1teagle/kokoro-onnx), [faster-whisper](https://github.com/SYSTRAN/faster-whisper), [WhisperSpeech](https://github.com/WhisperSpeech/WhisperSpeech).
