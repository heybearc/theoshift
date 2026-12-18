---
date: 2026-12-18
purpose: Scratchpad for today's discoveries (promote on /checkpoint)
---

## Today

### Focus
- v4.48.0 is live and synced. Install iOS build 18 or Android version code 12 for the native event header.

### Discoveries / Notes
- Oversight phone home is Events and Help (`ed3cc03c`). Inside an event: Overview, Positions, Volunteers, More. D-TS-064.
- Classic Positions is retired (`0176d6aa`). `/positions` redirects to the day board. D-TS-065.
- STANDBY BLUE has `0176d6aa`. LIVE is still v4.48.0. Switch was not made.
- Signing in at `http://10.92.3.24:3001` returns to the public site for CSRF. Use https://blue.theoshift.com.
- iOS build 18 and Android version code 12 do not include the new home bar. Do not upload those numbers again.
- LIVE is GREEN `10.92.3.22` and was v4.48.0 at the earlier checkpoint. Switch #126.
- Production HAProxy routes `theoshift.com` to green. MCP `haproxy.backend` reported `error` on this checkpoint.
- `ssh prox "pct exec 136"` does not reach HAProxy. Use `ssh haproxy`.
- iOS build 18 and Android version code 12 are uploaded. Do not upload them again.
- The installed app that sets only `theoshift-app` gets the on-page Menu. D-TS-063.
- Feedback query failed: Postgres at `10.92.3.21` refused the connection.
- The phone event QR is a copy the phone closes itself (`1b55cc94`). Moving the website’s React node crashed the page. D-TS-066.
- Event list dates use the calendar day. UTC midnight was showing the previous day in US time zones.
- The event screen waits until the event list has loaded before sending someone home.
- STANDBY BLUE has `1b55cc94`. LIVE is still v4.48.0. Switch was not made.

### Decisions to Promote
- D-TS-066 recorded. The phone keeps its own QR copy. Do not move the React QR node.

### Blockers / Risks
- FB-036 still blocked on age format, visibility, and photo storage.
- Urgent feedback was not rechecked because the database query failed.

### Links / Commands
- LIVE: https://theoshift.com
- STANDBY: https://blue.theoshift.com
- Release: https://github.com/heybearc/theoshift/releases/tag/v4.48.0
