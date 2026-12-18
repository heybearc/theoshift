# TheoShift Task State

**Last updated:** 2026-12-18  
**Branch:** `main` (`0176d6aa`)  
**Production:** **LIVE** **GREEN** `10.92.3.22` healthy, version **4.48.0**. **STANDBY** **BLUE** `10.92.3.24` has `0176d6aa` (not a version bump). Switch #126 (2026-12-15). HAProxy `use_backend theoshift_green if is_theoshift`.

---

## Current Task

Oversight on the phone starts on the event list. Inside an event, the bar is Overview, Positions, Volunteers, and More. Classic Positions is retired. Event toolbars on a phone use short labels or one Actions menu. Both changes are on STANDBY. LIVE is still v4.48.0. iOS build 18 and Android version code 12 do not include the new home bar. FB-036 still blocked. Urgent feedback was not rechecked (database query failed).

### What I'm doing right now

Checkpoint after the phone event flow and the Positions cleanup.

### Recent completions

- ✅ **Phone event flow** — Oversight home is Events and Help. Opening an event shows Overview, Positions, Volunteers, and More. On STANDBY (`ed3cc03c`). D-TS-064.
- ✅ **Classic Positions retired** — Day board only. Phone toolbars shortened. On STANDBY (`0176d6aa`). D-TS-065.
- ✅ **v4.48.0** — Emoji, GIFs, and one event menu. Shipped and synced (`018d8a7f`, 2026-12-15). Switch #126. LIVE GREEN.
- ✅ **Store builds** — iOS build 18 in TestFlight. Android version code 12 on the Play internal track. Neither was submitted for review. Do not upload 18 or 12 again.
- ✅ **QR print** — Printing stays on the current page when the phone web view blocks a new window.
- ✅ **v4.47.1** — One phone bar. Open an event from the event list. Shipped and synced (`9bf56906`, 2026-12-14). Switch #125.

### Next steps

1. Try the event pages on STANDBY at https://blue.theoshift.com (the raw standby IP fails sign-in because the site URL is the public host).
2. A new phone build is required for the Events/Help home bar. Do not upload iOS build 18 or Android version code 12 again.
3. FB-036 stays blocked until age format, visibility, and photo storage are chosen.

## Exact next command

Open https://blue.theoshift.com, sign in as oversight, open an event, and check Positions, Volunteers, count times, lanyards, and chat on a phone.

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
