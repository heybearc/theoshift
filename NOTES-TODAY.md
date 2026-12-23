---
date: 2026-12-23
purpose: Scratchpad for today's discoveries (promote on /checkpoint)
---

## Today

### Focus
- Compact event pages are on LIVE GREEN. Install iOS build 19 or Android version code 14 and check each event menu page on a phone and tablet.

### Discoveries / Notes
- LIVE is GREEN `10.92.3.22` at `9fae4508`, v4.49.0. STANDBY is BLUE `10.92.3.24` at `7f3020f2`. HAProxy `use_backend theoshift_green if is_theoshift`.
- MCP lastSwitch still lists 2026-12-18 switch #127. Trust HAProxy and `get_deployment_status` for color.
- Compact event pages: short labels or Actions on a phone; lanyard cards below `lg`. D-TS-068.
- STANDBY BLUE has the wider short release gate (`7f3020f2`). Local `main` is `b3ada256` (submodule sync).
- qa-01 STANDBY URL should be https://blue.theoshift.com while BLUE is standby.
- New feedback rows: 0. Urgent feedback rows: 0.

### Decisions to Promote
- D-TS-068 recorded. Event pages stay compact on a phone and tablet.

### Blockers / Risks
- FB-036 still blocked on age format, visibility, and photo storage.

### Links / Commands
- LIVE: https://theoshift.com
- STANDBY: https://blue.theoshift.com
- Color check: `get_deployment_status` app `theoshift`
