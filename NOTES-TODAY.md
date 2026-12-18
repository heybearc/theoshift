---
date: 2026-12-18
purpose: Scratchpad for today's discoveries (promote on /checkpoint)
---

## Today

### Focus
- v4.48.0 is live and synced. Install iOS build 18 or Android version code 12 for the native event header.

### Discoveries / Notes
- LIVE is GREEN `10.92.3.22` and STANDBY is BLUE `10.92.3.24`, both v4.48.0. Switch #126. `main` is `5fd58348`.
- Production HAProxy routes `theoshift.com` to green. MCP `haproxy.backend` reported `error` on this checkpoint.
- `ssh prox "pct exec 136"` does not reach HAProxy. Use `ssh haproxy`.
- iOS build 18 and Android version code 12 are uploaded. Do not upload them again.
- The installed app that sets only `theoshift-app` gets the on-page Menu. D-TS-063.
- Feedback query failed: Postgres at `10.92.3.21` refused the connection.

### Decisions to Promote
- D-TS-063 recorded in this checkpoint. D-TS-061 and D-TS-062 consequences updated for the ship.

### Blockers / Risks
- FB-036 still blocked on age format, visibility, and photo storage.
- Urgent feedback was not rechecked because the database query failed.

### Links / Commands
- LIVE: https://theoshift.com
- STANDBY: https://blue.theoshift.com
- Release: https://github.com/heybearc/theoshift/releases/tag/v4.48.0
