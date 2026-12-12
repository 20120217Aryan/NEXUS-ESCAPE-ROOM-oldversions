# Verification

Verified locally on 27 October 2026 in Microsoft Edge using Playwright.

- TypeScript check and Vite production build passed.
- Boot entry, help, scan and evidence tab navigation passed.
- Access before scanning or before six verified clues is rejected.
- Incorrect clue and incorrect timestamp are rejected; lowercase clue answers are accepted.
- Six correct clues plus `access 23:49` reaches the lockdown ending.
- Reset returns to the boot screen and clears evidence and relay progress.
- Operator configuration persists across reload; demo configuration can be restored.
- At 390px viewport width, no horizontal page overflow.
- Production service worker cached HTML, JavaScript and CSS; offline reload successfully rendered the app.
- No uncaught browser page errors.

Preview requires the local server. Initial package installation requires an internet connection. Offline browser caching requires one successful initial production visit on the same origin.
