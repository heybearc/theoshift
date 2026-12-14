# TheoShift Task State

**Last updated:** 2026-12-14  
**Branch:** `main` (`969c5801`)  
**Production:** **LIVE** **BLUE** `10.92.3.24` healthy, version **4.46.0**. **STANDBY** **GREEN** `10.92.3.22` healthy, version **4.46.0**. Switch #122 (2026-12-13). Both nodes synced.

---

## Current Task

v4.46.0 is shipped and synced. Phone sign-in matches the website. FB-036 still blocked. Urgent feedback: 0 (not rechecked this session).

### What I'm doing right now

Checkpoint after `/ship` and `/sync`.

### Recent completions

- ✅ **v4.46.0** — Phone sign-in matches the website. Face ID or fingerprint unlock. Oversight sessions register for message alerts. Shipped and synced (`969c5801`, 2026-12-13). Switch #122. LIVE BLUE, STANDBY GREEN.
- ✅ **Store builds** — iOS build 14 uploaded to TestFlight. Android version code 6 on the Play internal track. Neither was submitted for review or promoted.
- ✅ **Release gate** — Sign-in layout test plus the published gate passed on standby before the switch (`d2cca267`).

### Next steps

1. Install iOS build 14 from TestFlight and Android version code 6 from the Play internal track. Confirm the new sign-in, biometric unlock, and Notifications row.
2. FB-036 stays blocked until age format, visibility, and photo storage are chosen.

## Exact next command

Install the new phone builds. Do not upload another store build for 14 or version code 6.

---

## Known issues

**Current**

- New production feedback: 0. Urgent: 0 (not rechecked 2026-12-14).

**Infrastructure**

- Blue-green via HAProxy; do not assume container color without `get_deployment_status`.
- If MCP `haproxy.backend` is `error`, read `use_backend … if is_theoshift` before `/release` (D-TS-047).
- Color hostnames must stay on their node: `blue.theoshift.com` → BLUE, `green.theoshift.com` → GREEN (D-TS-048). After switch #122, qa-01 `STANDBY_URL` should be `https://green.theoshift.com`.
- Agent Android uploads need `JAVA_HOME=/opt/homebrew/opt/openjdk@17` and `ANDROID_HOME=~/Library/Android/sdk`. The lane bumps the version code before Gradle runs, so a failed attempt must be set back before a retry.
- qa-01 clone can be left dirty on `package-lock.json` after `npm install`. `git checkout -- package-lock.json` before the gate if the script reports a dirty tree.
