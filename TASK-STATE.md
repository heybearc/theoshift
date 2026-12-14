# TheoShift Task State

**Last updated:** 2026-12-14  
**Branch:** `main` (`70cd9b7d`)  
**Production:** **LIVE** **BLUE** `10.92.3.24` healthy, version **4.46.1**. **STANDBY** **GREEN** `10.92.3.22` healthy, version **4.46.1**. Switch #123 (2026-12-14). Both nodes synced. The sync health check failed once while green was restarting; green then served 4.46.1.

---

## Current Task

v4.46.1 is shipped and synced. Phone sign-in stays signed in after the Face ID prompt. FB-036 still blocked. Urgent feedback: 0 (not rechecked this session).

### What I'm doing right now

Checkpoint after `/ship` and `/sync`.

### Recent completions

- ✅ **v4.46.1** — Phone sign-in stays signed in after the Face ID prompt. Chat alerts use a volunteer session only, so an oversight token is not cleared by a 401. Shipped and synced (`70cd9b7d`, 2026-12-14). Switch #123. LIVE BLUE, STANDBY GREEN.
- ✅ **Store builds** — iOS build 15 uploaded to TestFlight. Android version code 9 on the Play internal track. Neither was submitted for review or promoted. Codes 7 and 8 were bumped by failed Gradle attempts and were not uploaded.
- ✅ **Release gate** — Chat-alert rejection test plus the published gate passed on standby before the switch (`d9397635`).

### Next steps

1. Install iOS build 15 from TestFlight and Android version code 9 from the Play internal track. Sign in and confirm the app stays open after the Face ID prompt.
2. FB-036 stays blocked until age format, visibility, and photo storage are chosen.

## Exact next command

Install iOS build 15 and Android version code 9. Do not upload those numbers again.

---

## Known issues

**Current**

- New production feedback: 0. Urgent: 0 (not rechecked 2026-12-14).

**Infrastructure**

- Blue-green via HAProxy; do not assume container color without `get_deployment_status`.
- If MCP `haproxy.backend` is `error`, read `use_backend … if is_theoshift` before `/release` (D-TS-047).
- Color hostnames must stay on their node: `blue.theoshift.com` → BLUE, `green.theoshift.com` → GREEN (D-TS-048). After switch #122, qa-01 `STANDBY_URL` should be `https://green.theoshift.com`.
- Agent Android uploads need `JAVA_HOME` from Android Studio's JBR and `ANDROID_HOME=~/Library/Android/sdk`. Homebrew `openjdk@17` has no `java` binary on this Mac. The lane bumps the version code before Gradle runs.
- qa-01 clone can be left dirty on `package-lock.json` after `npm install`. `git checkout -- package-lock.json` before the gate if the script reports a dirty tree.
