# TheoShift Task State

**Last updated:** 2026-12-18  
**Branch:** `main` (`5fd58348`)  
**Production:** **LIVE** **GREEN** `10.92.3.22` healthy, version **4.48.0**. **STANDBY** **BLUE** `10.92.3.24` healthy, version **4.48.0**. Switch #126 (2026-12-15). HAProxy `use_backend theoshift_green if is_theoshift`.

---

## Current Task

v4.48.0 is live and synced. Event chat can send an emoji or a GIF. A phone session shows one Menu for the event sections, QR code, Settings, and view-as. iOS build 18 is in TestFlight. Android version code 12 is on the Play internal track. Neither was submitted for review. FB-036 still blocked. Urgent feedback was not rechecked (database query failed).

### What I'm doing right now

Checkpoint after v4.48.0.

### Recent completions

- ✅ **v4.48.0** — Emoji, GIFs, and one event menu. Shipped and synced (`018d8a7f`, 2026-12-15). Switch #126. LIVE GREEN, STANDBY BLUE. Both nodes report 4.48.0.
- ✅ **Store builds** — iOS build 18 in TestFlight. Android version code 12 on the Play internal track. Neither was submitted for review. Do not upload 18 or 12 again.
- ✅ **QR print** — Printing stays on the current page when the phone web view blocks a new window.
- ✅ **v4.47.1** — One phone bar. Open an event from the event list. Shipped and synced (`9bf56906`, 2026-12-14). Switch #125.

### Next steps

1. Install iOS build 18 or Android version code 12 to get the native event header and the phone GIF composer. Do not upload those numbers again.
2. FB-036 stays blocked until age format, visibility, and photo storage are chosen.

## Exact next command

Install the TestFlight or Play internal build. Do not upload iOS build 18 or Android version code 12 again.

---

## Known issues

**Current**

- Urgent feedback was not rechecked on 2026-12-18. The production database query failed (`10.92.3.21` refused the connection).
- FB-036 stays blocked on age format, visibility, and photo storage.

**Infrastructure**

- Blue-green via HAProxy; do not assume container color without `get_deployment_status`.
- If MCP `haproxy.backend` is `error`, read `use_backend … if is_theoshift` before `/release` (D-TS-047). On 2026-12-18 MCP reported `error`; production HAProxy still routes `theoshift.com` to green.
- Color hostnames must stay on their node: `blue.theoshift.com` → BLUE, `green.theoshift.com` → GREEN (D-TS-048). After switch #126, qa-01 `STANDBY_URL` should be `https://blue.theoshift.com`.
- Agent Android uploads need `JAVA_HOME` from Android Studio's JBR and `ANDROID_HOME=~/Library/Android/sdk`. The lane bumps the version code before Gradle runs.
- qa-01 clone can be left dirty on `package-lock.json` after `npm install`. `git checkout -- package-lock.json` before the gate if the script reports a dirty tree. Keep `package.json` and both lockfile version fields together.
- `ssh prox "pct exec 136"` fails. HAProxy is not CT 136 on that node. Production routing is `ssh haproxy`.
