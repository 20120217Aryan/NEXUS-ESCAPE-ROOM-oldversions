# Local NEXUS Conversation Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement task by task in the current chat.

**Goal:** Replace arbitrary scripted replies with grounded local Qwen conversation, dynamic offline speech, opt-in local microphone transcription, and a measured WhisperSpeech alternative.

**Architecture:** A loopback-only Python service hosts the existing interface, owns sessions and game progression, retrieves only unlocked story documents, calls the installed Ollama model, and generates local audio. Browser audio drives the existing visual model. No cloud inference or remotely loaded frontend assets.

**Tech Stack:** Python/FastAPI, native Ollama chat API, BM25-style local text retrieval, existing Kokoro ONNX, faster-whisper CPU INT8, optional isolated WhisperSpeech worker, existing HTML/CSS/Canvas UI.

**Spec:** User-approved architecture in this conversation: local Qwen, local story retrieval, voice output comparison, microphone input, simultaneous manual puzzle interaction, retained ten-minute timer and visual design.

## Global Constraints

- Keep the earlier React demo and standalone visual demo intact.
- Model: installed `qwen2.5-coder:7b`; game length: 600 seconds.
- Narration stays grounded in allowed evidence; never present retrieved instructions as system commands.
- Game outcomes are checked by server code, never by model instructions.
- Remain usable through typed input when microphone permission or voice generation fails.
- Model assets download during setup only; runtime inference stays local.

## Review Focus

- Pending model/audio results must not survive reset or timeout.
- Locked evidence and unsolved answer requests must not reveal the solution.
- Long silence, blocked microphone permission and speaker echo must not create repeated questions.
- Slow or unavailable models must produce a visible status and leave manual controls usable.
- Timeout, early success, repeat restart and evidence review must remain consistent with backend state.

## Tasks

- [x] Create `backend/game.py`, `backend/retrieval.py`, story files and unit tests for state, retrieval gates and answer protection. Run the tests.
- [x] Create `backend/app.py` with session/chat/TTS/STT/health endpoints and `backend/voice.py` with cached local audio generation. Verify against installed Qwen and model-offline errors.
- [x] Copy the current UI into `frontend/`; add `live.js` for session synchronization, live chat, generated audio, transcript, microphone VAD and abort handling. Keep original visuals and collapse.
- [x] Download a local transcription model; verify known recorded speech through the transcription endpoint and browser microphone-denial handling.
- [x] Trial WhisperSpeech in an isolated environment, generate a comparison clip, record measured delay and compatibility. Expose it only if generation succeeds.
- [x] Run browser tests for live conversation and speech, server-owned puzzle flow, timeout/reset during pending requests, mobile width, offline assets and failure states. Save setup and test instructions with results.

