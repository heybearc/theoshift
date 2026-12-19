# TheoShift Task State

**Last updated:** 2026-12-19  
**Branch:** `main` (`08cff5d3`)  
**Production:** **LIVE** **BLUE** `10.92.3.24` healthy, version **4.49.0**. **STANDBY** **GREEN** `10.92.3.22` healthy, version **4.49.0**. Switch #127 (2026-12-18). HAProxy `use_backend theoshift_blue if is_theoshift`.

---

## Current Task

v4.49.0 is live and synced. Mail goes through Cloudigan Mail. Positions is the day board. The phone event flow, QR copy, and calendar-day dates shipped. iOS build 19 is in TestFlight. Android version code 14 is on the Play internal track. Neither was submitted for review. FB-036 still blocked. New feedback rows: 0.

### What I'm doing right now

Checkpoint after v4.49.0 shipped and synced.

### Recent completions

- ✅ **v4.49.0** — Cloudigan Mail, day board Positions, phone event QR and calendar-day dates. Shipped and synced (`24e8b902`, 2026-12-18). Switch #127. LIVE BLUE. qa-01 full suite 190 passed, 30 skipped; generated tests 9/9.
- ✅ **Store builds** — iOS build 19 in TestFlight. Android version code 14 on the Play internal track. Do not upload 19 or 14 again.
- ✅ **Phone QR, dates, and event load** — Shipped in v4.49.0. D-TS-066.
- ✅ **Phone event flow** — Shipped in v4.49.0. D-TS-064.
- ✅ **Classic Positions retired** — Shipped in v4.49.0. D-TS-065.
- ✅ **Cloudigan Mail** — Invitations, sign-in links, and notices use the shared mailbox. D-TS-067.
- ✅ **v4.48.0** — Emoji, GIFs, and one event menu. Shipped and synced (`018d8a7f`, 2026-12-15). Switch #126.

### Next steps

1. Install iOS build 19 or Android version code 14 to get the Events/Help home bar, the QR copy, and the date fix. Do not upload those numbers again.
2. FB-036 stays blocked until age format, visibility, and photo storage are chosen.

## Exact next command

Install the TestFlight or Play internal build, sign in as oversight, open an event, and check the event QR, Positions, Volunteers, and the event date.

---

## Known issues

**Current**

- FB-036 stays blocked on age format, visibility, and photo storage.

**Infrastructure**

- Blue-green via HAProxy; do not assume container color without `get_deployment_status`.
- If MCP `haproxy.backend` is `error`, read `use_backend … if is_theoshift` before `/release` (D-TS-047).
- Color hostnames must stay on their node: `blue.theoshift.com` → BLUE, `green.theoshift.com` → GREEN (D-TS-048). After switch #127, qa-01 `STANDBY_URL` should be `https://green.theoshift.com`.
- Agent Android uploads need `JAVA_HOME` from Homebrew OpenJDK 17 (`/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home`) and `ANDROID_HOME=~/Library/Android/sdk`. The lane bumps the version code before Gradle runs. A failed lane can leave the code already incremented.
- qa-01 clone can be left dirty on `package-lock.json` after `npm install`. `git checkout -- package-lock.json` before the gate if the script reports a dirty tree. Keep `package.json` and both lockfile version fields together. Pass the baseline as a commit SHA; a tag may be missing until `git fetch --tags`.
- `ssh prox "pct exec 136"` fails. HAProxy is not CT 136 on that node. Production routing is `ssh haproxy`.
