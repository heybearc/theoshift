---
date: 2026-12-14
purpose: Scratchpad for today's discoveries (promote on /checkpoint)
---

## Today

### Focus
- Shipped v4.46.1. Phone sign-in stays signed in after the Face ID prompt.

### Discoveries / Notes
- LIVE is BLUE `10.92.3.24`, STANDBY is GREEN `10.92.3.22`. Both are v4.46.1. Switch #123.
- iOS build 15 is in TestFlight. Android version code 9 is on the Play internal track. Version codes 7 and 8 were not uploaded.
- The release gate passed on https://blue.theoshift.com before the switch.
- The green sync deploy reported a health-check failure while the server was restarting. Green then served 4.46.1.
- Agent Android builds need Android Studio's JBR as `JAVA_HOME` and `ANDROID_HOME=~/Library/Android/sdk`.

### Decisions to Promote
- D-TS-060: oversight phone tabs are Events, Volunteers, Positions, and Help. Chat alerts use a volunteer session only.

### Blockers / Risks
- FB-036 still blocked on age format, visibility, and photo storage.
- Do not upload iOS build 15 or Android version code 9 again.
- Oversight navigation (`5ab17a8a`) is on STANDBY GREEN only. The phone still needs a new store build before those tabs appear.
- Face ID was not tried on a device yet.

### Links / Commands
- LIVE: https://theoshift.com
- STANDBY: https://green.theoshift.com
- Release: https://github.com/heybearc/theoshift/releases/tag/v4.46.1 
