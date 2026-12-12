# NEXUS — The missing minutes

Open `interactive-demo.html` in Edge or Chrome. This standalone file contains all styling, code, generated ambience, interface effects and ten embedded spoken recordings. No installation or internet is required.

## Start here

1. Select **Activate NEXUS**. The offline scripted voice explains your task, and the 2-minute countdown starts.
2. Choose the **Security log**, **Medical report**, and **Vale’s statement** tabs. Use **Inspect record** to read each file in full. Inspect all three records.
3. Enter the exact time of death and select **Verify time**.
4. Select **Ask for a hint** or type a question to hear a scripted response. Try “medical report,” “Vale’s alibi,” or “what is my task?”

The two-minute timer stays visible in the header while scrolling. It stops on success. The final ten seconds have a visual beat and a quiet countdown tick. At zero, the visible page panels fracture and fall away in 3D, then a **Connection lost** screen appears. Restart starts a fresh round. Review reopens the evidence with answers disabled. Restart clears investigation progress and keeps notebook text. Reloading the page starts a fresh session.

## Interaction

- A full-page dot field lifts toward the pointer, changes perspective and apparent size, casts small shadows, and settles when the pointer leaves. Scrolling produces parallax across its layers.
- The NEXUS memory surface moves continuously while idle. Its geometry deforms more strongly in response to actual speech audio, and its status changes while speaking.
- Three numbered memory nodes open their corresponding evidence records when clicked. Inspected nodes change to checkmarks. The evidence tabs provide the same navigation for keyboard users.
- The mission brief and record sheet have subtle pointer-driven perspective. The objective and answer input remain readable and usable.
- New motion includes a page entrance, 3D record turns, evidence-recovery stamps, click rings, ripples across the dot field, discovery pulses and the staged timeout collapse.
- Day and Night use separate palettes. Interface sounds and background ambience start with the first user interaction.
- The notebook holds text for the current page session.
- System reduced-motion preferences are respected. Buttons for sound and motion are intentionally absent.

## What the voice is

Ten scripted lines are generated locally with [Kokoro ONNX](https://github.com/thewh1teagle/kokoro-onnx), using the `af_heart` neural voice at conversational speed. This replaces the older Windows system voice. Recordings are embedded in the HTML and played through the local audio system, so the demo requires no voice service, server or internet at playback time. The local voice model was downloaded once during authoring. [Voice metadata](voice-manifest.json) records each generated clip’s duration and checksum. Kokoro ONNX is MIT-licensed and the model is Apache-2.0-licensed, as documented in the project’s README.

This demo has no live conversational AI, microphone input, speech recognition, RAG, or physical lighting connection. Typed questions select predetermined dialogue. The browser preview labels this explicitly.

The original React prototype is a separate project and is unchanged.

## Facilitator solution

Inspect all three records, then submit **23:49** or **2349**. The medical report confirms that the loss of the biometric signal marks the time of death. The emergency call at 23:52 is a distraction.

## Verification

Verified in Edge: continuous idle model motion, pointer-driven dot depth (2,080 dots at the desktop test size), clickable memory-node navigation, embedded offline voice playback and nonzero audio activity, ongoing ambience after skipping speech, activation, countdown, inspection requirements, task updates, wrong/right answers, success stopping the timer, reset, timeout disabling answers, theme changes, mobile width at 390 pixels, local-file playback without network access, and reduced-motion preferences. No uncaught page errors were observed. Visual captures were reviewed for desktop day/night and mobile layouts. Speaker output volume and subjective voice quality need user listening feedback.

The latest revision additionally verifies embedded 24 kHz neural recordings, actual falling-panel animation on expiry, the timeout result screen, evidence-review mode, repeated restarts from the ending, offline timeout narration, new discovery interactions, and reduced-motion fallback without falling panels.

