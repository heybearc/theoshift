# TheoShift Task State

**Last updated:** 2026-12-23  
**Branch:** `main` (`b3ada256`)  
**Production:** **LIVE** **GREEN** `10.92.3.22` healthy, version **4.49.0**, commit `9fae4508`. **STANDBY** **BLUE** `10.92.3.24` healthy, version **4.49.0**, commit `7f3020f2`. HAProxy `use_backend theoshift_green if is_theoshift`. MCP lastSwitch still lists 2026-12-18 switch #127; trust HAProxy and `get_deployment_status`.

---

## Current Task

v4.49.0 is live. Compact phone and tablet event pages are on LIVE GREEN (`9fae4508`). STANDBY BLUE has the wider short release gate (`7f3020f2`). Mail goes through Cloudigan Mail. Positions is the day board. iOS build 19 is in TestFlight. Android version code 14 is on the Play internal track. Neither was submitted for review. FB-036 still blocked. New feedback rows: 0. Urgent feedback rows: 0.

### What I'm doing right now

Checkpoint after compact event pages reached LIVE and the release-gate change landed on STANDBY.

### Recent completions

- ✅ **Compact event pages** — Overview through Settings use short labels or Actions on a phone; lanyards use cards below `lg`. LIVE GREEN (`9fae4508`). D-TS-068.
- ✅ **Short release gate** — Wider gate and archived generated specs on STANDBY BLUE (`7f3020f2`). Not switched.
- ✅ **v4.49.0** — Cloudigan Mail, day board Positions, phone event QR and calendar-day dates. Shipped (`24e8b902`, 2026-12-18).
- ✅ **Store builds** — iOS build 19 in TestFlight. Android version code 14 on the Play internal track. Do not upload 19 or 14 again.
- ✅ **Phone QR, dates, and event load** — Shipped in v4.49.0. D-TS-066.
- ✅ **Phone event flow** — Shipped in v4.49.0. D-TS-064.
- ✅ **Classic Positions retired** — Shipped in v4.49.0. D-TS-065.
- ✅ **Cloudigan Mail** — Invitations, sign-in links, and notices use the shared mailbox. D-TS-067.

### Next steps

1. Install iOS build 19 or Android version code 14, open an event, and check the compact Overview, Positions, Volunteers, Count Times, Lanyards, IVS, Documents, Chat, Permissions, and Settings pages on a phone and tablet.
2. FB-036 stays blocked until age format, visibility, and photo storage are chosen.
3. Review the wider short release gate on STANDBY BLUE before any `/release`.

## Exact next command

Install the TestFlight or Play internal build, sign in as oversight, open an event, and check each event menu page on a phone and a tablet.

---

## Known issues

**Current**

- FB-036 stays blocked on age format, visibility, and photo storage.
- STANDBY BLUE is `7f3020f2`. Local `main` is `b3ada256` (submodule sync only). LIVE GREEN is `9fae4508`.

**Infrastructure**

- Blue-green via HAProxy; do not assume container color without `get_deployment_status`.
- If MCP `haproxy.backend` is `error`, read `use_backend … if is_theoshift` before `/release` (D-TS-047).
- Color hostnames must stay on their node: `blue.theoshift.com` → BLUE, `green.theoshift.com` → GREEN (D-TS-048). STANDBY is BLUE, so qa-01 `STANDBY_URL` should be `https://blue.theoshift.com`.
- Agent Android uploads need `JAVA_HOME` from Homebrew OpenJDK 17 (`/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home`) and `ANDROID_HOME=~/Library/Android/sdk`. The lane bumps the version code before Gradle runs. A failed lane can leave the code already incremented.
- qa-01 clone can be left dirty on `package-lock.json` after `npm install`. `git checkout -- package-lock.json` before the gate if the script reports a dirty tree. Keep `package.json` and both lockfile version fields together. Pass the baseline as a commit SHA; a tag may be missing until `git fetch --tags`.
- `ssh prox "pct exec 136"` fails. HAProxy is not CT 136 on that node. Production routing is `ssh haproxy`.
