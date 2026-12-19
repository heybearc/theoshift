---
date: 2026-12-19
purpose: Scratchpad for today's discoveries (promote on /checkpoint)
---

## Today

### Focus
- v4.49.0 is live and synced. Install iOS build 19 or Android version code 14 for the phone event flow, QR copy, and date fix.

### Discoveries / Notes
- LIVE is BLUE `10.92.3.24` at v4.49.0. STANDBY is GREEN `10.92.3.22` at v4.49.0. Switch #127.
- Mail goes through Cloudigan Mail. D-TS-067.
- qa-01 full suite ran because magic-link send changed: 190 passed, 30 skipped. Generated tests 9/9.
- iOS build 19 and Android version code 14 are uploaded. Do not upload them again.
- Agent Android uploads need Homebrew OpenJDK 17 as `JAVA_HOME` and `ANDROID_HOME=~/Library/Android/sdk`. A failed Gradle run can leave the version code already incremented.
- qa-01 release gate needs the baseline as a commit SHA. Tag `v4.48.0` was missing until `git fetch --tags`.
- After switch #127, qa-01 STANDBY is https://green.theoshift.com.
- New feedback rows: 0. Urgent feedback rows: 3.

### Decisions to Promote
- D-TS-067 recorded. TheoShift mail goes through Cloudigan Mail.

### Blockers / Risks
- FB-036 still blocked on age format, visibility, and photo storage.

### Links / Commands
- LIVE: https://theoshift.com
- STANDBY: https://green.theoshift.com
- Release: https://github.com/heybearc/theoshift/releases/tag/v4.49.0
