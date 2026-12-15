---
date: 2026-12-15
purpose: Scratchpad for today's discoveries (promote on /checkpoint)
---

## Today

### Focus
- Event menu and Slack-style chat (emoji and GIF) are on STANDBY. LIVE stays v4.47.1.

### Discoveries / Notes
- LIVE is BLUE `10.92.3.24` v4.47.1 (`9bf56906`). STANDBY is GREEN `10.92.3.22` at `2e6f4a6a`. Switch #125.
- iOS build 17 and Android version code 11 are the v4.47.1 store builds. Do not upload them again.
- Hide the in-page section switcher only under `theoshift-app-menu`. Build 17 only sets `theoshift-app`.
- GIF search is GifJif. The message stores the HTTPS URL. `/api/chat/gifs/file` proxies the bytes.
- qa-01 dirties `package-lock.json` when `package.json` and the lockfile version fields disagree.

### Decisions to Promote
- D-TS-061 and D-TS-062 recorded in this checkpoint.

### Blockers / Risks
- FB-036 still blocked on age format, visibility, and photo storage.
- QR print stays blocked inside the phone web view.
- Installed store builds do not show the hamburger or the phone GIF composer until the next `/ship`.

### Links / Commands
- LIVE: https://theoshift.com
- STANDBY: https://green.theoshift.com
- Release: https://github.com/heybearc/theoshift/releases/tag/v4.47.1
