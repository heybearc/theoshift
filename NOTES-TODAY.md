---
date: 2026-12-14
purpose: Scratchpad for today's discoveries (promote on /checkpoint)
---

## Today

### Focus
- Checkpoint after shipping v4.46.0.

### Discoveries / Notes
- LIVE is BLUE `10.92.3.24`, STANDBY is GREEN `10.92.3.22`. Both are v4.46.0. Switch #122.
- iOS build 14 is in TestFlight. Android version code 6 is on the Play internal track.
- The release gate passed on https://blue.theoshift.com before the switch. qa-01 `package-lock.json` had to be discarded so the pull could fast-forward.
- Agent Android builds need Homebrew OpenJDK 17 and `~/Library/Android/sdk`. A failed lane still increments the version code.

### Decisions to Promote
- D-TS-059 recorded: phone sign-in matches the website, biometric unlock, oversight message alerts.

### Blockers / Risks
- FB-036 still blocked on age format, visibility, and photo storage.
- Do not upload store build 14 or version code 6 again.

### Links / Commands
- LIVE: https://theoshift.com
- STANDBY: https://green.theoshift.com
- Release: https://github.com/heybearc/theoshift/releases/tag/v4.46.0 
