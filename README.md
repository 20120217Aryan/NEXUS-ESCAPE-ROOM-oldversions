# NEXUS Escape Room · Prototype archive

Three versions of a forensic escape room by [Aryan Dahiya](https://github.com/20120217Aryan). Each asks the same question. **When did the victim die?** The way you investigate changes from a command-line terminal to a voiced case file and finally to a retro workstation where you can question NEXUS aloud.

**Want to play right away?** [Download the ZIP](https://github.com/20120217Aryan/NEXUS-ESCAPE-ROOM-oldversions/archive/refs/heads/main.zip), extract it, and open `outputs/nexus-voice-design/interactive-demo.html` in Chrome or Edge. On Windows, double-click `OPEN-EARLIER-DESIGN.cmd` for the same demo. No installation or internet connection is needed after download.

![The Lazarus research workstation with its curved CRT display](outputs/nexus-live/curved-crt-desktop.png)

*The Lazarus workstation is the most recent build in this archive. For the current project, see [NEXUS: The Last Experiment](https://github.com/20120217Aryan/NEXUS-ESCAPE-ROOM-NEW).*

## Choose a build

| Build | What you do | What you need |
| --- | --- | --- |
| [The Last Protocol](outputs/nexus-os/) | Search the terminal, read three dossiers and verify six clues from earlier rooms. | Python 3 to serve the compiled demo, or Node.js for development |
| [The Missing Minutes](outputs/nexus-voice-design/) | Compare three records before a two-minute countdown expires. Ten recorded voice clips guide the investigation. | Chrome or Edge |
| [Lazarus research workstation](outputs/nexus-live/) | Question NEXUS by voice or text during a ten-minute team session. A facilitator runs the room from a separate operator desk. | Windows, Python 3.12, Ollama and local models |

## Play The Missing Minutes

Select **Activate NEXUS** to start the clock. Open the security log, medical report and Vale’s statement. Choose **Inspect record** on each one and use the notebook to compare timestamps. When you have a time of death, select **Verify time**.

If you run out of time, choose **Review** to revisit the records or **Restart** to try again with your notes intact. Reloading the page clears the notebook.

## Run The Last Protocol

From the repository root, serve the included [compiled build](outputs/nexus-os/dist/) with Python 3.

```powershell
python -m http.server 4181 --bind 127.0.0.1 --directory outputs/nexus-os/dist
```

Open [the terminal](http://127.0.0.1:4181/) and type `help`, then `scan`. The demo hints include sample clues for all six relays, so you can play without the physical rooms.

To edit the React and TypeScript prototype, use Node.js 22.12+ and npm.

```powershell
cd outputs/nexus-os
npm ci
npm run dev
```

Open the local URL printed by Vite. See the [prototype guide](outputs/nexus-os/README.md) for room configuration and build instructions.

## Set up the Lazarus workstation

The root launchers `START-OFFLINE.cmd` and `START-ORIGINAL-PROTOTYPE.cmd` expect the separate Full Offline package. This Git archive omits its bundled Python runtime, model weights and team database.

Install Python 3.12 and Ollama on Windows. Start Ollama, then run these commands in PowerShell from the repository root. The first setup needs internet access to download dependencies and models.

```powershell
cd outputs/nexus-live
ollama pull qwen2.5-coder:7b
.\setup.ps1
.\start-nexus.cmd
```

Keep the server window open. On the same computer, open the [operator desk](http://127.0.0.1:4180/operator) to configure entrance keys and create a team. Then open the [player workstation](http://127.0.0.1:4180/). The clock starts when the team unlocks the workstation.

The workstation uses Qwen through Ollama for conversation, faster-whisper for speech recognition and Kokoro for spoken replies. Players can also type. The application checks the evidence and final answer independently of the language model.

**Facilitators** can find rehearsal keys and the solution in the [operator guide](outputs/nexus-live/README.md). It contains spoilers.
