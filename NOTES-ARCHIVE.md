---
purpose: Archive of rolled daily notes
---


## 2026-07-26

_Rolled from NOTES-TODAY.md_

---
date: 2026-07-26
purpose: Scratchpad for today's discoveries (promote on /end-day)
---

## Today

### Focus
- Mid-day checkpoint after IVS + phone formatting releases (v4.26–v4.28)

### Discoveries / Notes
- LIVE + STANDBY both on **v4.28.0** (GREEN live / BLUE standby) — no undeployed work
- IVS: import template (STATUS + EARLY ENTRY), department contacts remove, approval-date clear on non-Approved, phone normalize app-wide
- Department contacts stay Approvals (manage) + Early Check-In lookup (incl. volunteer Early Check-In for IVS team) — user confirmed keep as-is
- Backlog item “import early-entry from spreadsheet” — **done** (v4.26+)

### Decisions to Promote
- Keep IVS department contacts placement (Approvals manage / Early Check-In lookup only)

### Blockers / Risks
- 

### Links / Commands
- Deploy contract: commit → push → STANDBY after each completed fix/feature

## 2026-07-28

_Rolled from NOTES-TODAY.md_

---
date: 2026-07-26
purpose: Scratchpad for today's discoveries (promote on /end-day)
---

## Today

### Focus
- Positions Option C: shift volunteersNeeded + capacity-aware auto-assign; redesign backloged

### Discoveries / Notes
- Multiple volunteers per shift already allowed; auto-assign treated any assignment as full; position oversight is 1:1 per position
- Shift-level OVERSEER role exists and is preferred for pool/display when present

### Decisions to Promote
- Option C on live page; full Positions redesign out-of-band (PLAN backlog)

### Blockers / Risks
- 

### Links / Commands
- Deploy STANDBY with runMigrations: true after Option C

## 2026-09-25

_Rolled from NOTES-TODAY.md_

---
date: 2026-09-25
purpose: Scratchpad for today's discoveries (promote on /end-day)
---

## Today

### Focus
- Ship v4.32.3 case-insensitive overseer login

### Discoveries / Notes
- LIVE BLUE / STANDBY GREEN, both v4.32.3 (`185e2062`)
- Color hostnames had been collapsed onto GREEN; restored per D-TS-048
- qa-01 `STANDBY_URL` must track the current STANDBY color host after switch

### Decisions to Promote
- D-TS-048 recorded

### Blockers / Risks
- None. 0 NEW feedback.

### Links / Commands
- https://github.com/heybearc/theoshift/releases/tag/v4.32.3

## 2026-10-15

_Rolled from NOTES-TODAY.md_

---
date: 2026-09-28
purpose: Scratchpad for today's discoveries (promote on /end-day)
---

## Today

### Focus
- Volunteers page: keep filters/search after volunteer edits

### Discoveries / Notes
- Volunteer row saves were doing a full page reload, which reset Inactive/search to Active defaults
- Fix: patch roster in place + success toast; URL/sessionStorage keep list state 

### Decisions to Promote
- 

### Blockers / Risks
- 

### Links / Commands
- 

## 2026-10-27

_Rolled from NOTES-TODAY.md_

---
date: 2026-10-26
purpose: Scratchpad for today's discoveries (promote on /end-day)
---

## Today

### Focus
- Mid-day checkpoint. No feature work in this session.

### Discoveries / Notes
- Repo is **v4.33.9** (`2865d196`). LIVE **GREEN** `10.92.3.22`, STANDBY **BLUE** `10.92.3.24`. Switch #99 and sync 2026-10-26. Both nodes healthy.
- Volunteer notes stay on the list. Phone layout for Positions and Volunteers. qa-01 positions and volunteers gate passed on STANDBY before the switch (17 passed, 2 skipped, plus the generated note test).
- qa-01 `STANDBY_URL` set to `https://blue.theoshift.com` after the switch.
- **FB-039** resolved in v4.33.9.

### Decisions to Promote
- None.

### Blockers / Risks
- **FB-039** resolved in v4.33.9. No open urgent feedback item from this session.

### Links / Commands
- STANDBY: `https://blue.theoshift.com`
- LIVE: `https://theoshift.com` (GREEN)

## 2026-10-31

_Rolled from NOTES-TODAY.md_

---
date: 2026-10-28
purpose: Scratchpad for today's discoveries (promote on /end-day)
---

## Today

### Focus
- Checkpoint after v4.33.10 ship. No new app work.

### Discoveries / Notes
- v4.33.10 is LIVE on BLUE and synced to GREEN (`cb3628ed`). Switch #100.
- Release gate passed: volunteers area plus bulk-edit and admin phone tests.
- Bulk edit now lists event overseers and keymen. Users, Locations, and Feedback have phone cards.
- qa-01 `STANDBY_URL` is `https://green.theoshift.com`.
- Chat-notify handoff from 2026-07-28 is already covered by v4.29.4 safeguards. Mark it done. No new code.
- Urgent new feedback: 0.

### Decisions to Promote
- FB-036 stays blocked until age format, who can see age and photo, and photo storage are chosen.

### Blockers / Risks
- FB-036 cannot start until those three product choices are made.

### Links / Commands
- Release: https://github.com/heybearc/theoshift/releases/tag/v4.33.10
- STANDBY: https://green.theoshift.com

### Mid-day
- Shipped v4.33.11 (`78a82424`). LIVE GREEN `10.92.3.22` CT 132. STANDBY BLUE `10.92.3.24` CT 134. Switch #101, then synced.
- Selected rows show a count on a bottom bar. Volunteers Per page stays visible, including All and one-page lists.
- Release gate on GREEN passed (17 passed, 2 skipped) plus the new selection-count test. qa-01 lockfile was dirty; cleared with checkout before the rerun.
- qa-01 `STANDBY_URL` must move to `https://blue.theoshift.com` before the next gate.
- Urgent new feedback: 0.
- Next: FB-036 still blocked on age format, visibility, and photo storage.

## 2026-10-29

- Shipped v4.33.12 (`39d2623f`). LIVE BLUE `10.92.3.24`. STANDBY GREEN synced. Switch #102.
- STANDBY only, not shipped: assigned names on the shift line (`d586a675`); Set overseer/keyman includes checked stations (`44cb4ddc`); volunteers prefetch and service-worker 503 (`2ddf3841`).
- Positions does not call `volunteers?isActive&overseerId&perPage=-1`. That URL is the Volunteers page. The tab prefetch ran the heavy roster query.
- qa-01 `STANDBY_URL` is already `https://green.theoshift.com`.
- Urgent new feedback: 0.
- Next: review green, then `/ship`. FB-036 still blocked.

## 2026-10-30

- Shipped v4.33.13 (`8a1bbe3c`) then v4.33.14 (`09746a01`). LIVE BLUE `10.92.3.24` CT 134. STANDBY GREEN `10.92.3.22` CT 132 synced. Switch #104.
- Volunteers assigned to more than one count see only the current count until the next count time. Counts less than an hour apart wait out that hour.
- Count groups save when a counter is left blank. Empty string was rejected as an invalid payload, so new groups never stuck.
- Browser `content.js` “No Listener” errors are an extension, not the app. Volunteer and availability saves succeeded.
- qa-01 `STANDBY_URL` is `https://green.theoshift.com`, which matches STANDBY after the switch.
- Urgent new feedback: 0.
- Next: FB-036 still blocked on age format, visibility, and photo storage.
- Shipped v4.34.0 (`bb4dfdbd`) then v4.35.0 (`75315d46`). LIVE GREEN `10.92.3.22` CT 132. STANDBY BLUE `10.92.3.24` CT 134 synced. Switch #107.
- GREEN was suspended by a backup earlier today. Traffic stayed on BLUE until this release.
- Support is a user role and an event permission. It cannot create or delete events or change permissions.
- Amber Allen and Shannon Hamm are Support on the October circuit assembly. They need to sign out and sign in again.
- qa-01 `STANDBY_URL` is now `https://blue.theoshift.com`.
- Release gate passed on GREEN before the switch: 5 suite tests plus the Support grant test. qa-01 lockfile was dirty; cleared with checkout before the rerun.
- Urgent new feedback: 0.
- Shipped v4.36.0 (`a4bbf879`). LIVE BLUE `10.92.3.24` CT 134. STANDBY GREEN `10.92.3.22` CT 132 synced. Switch #108.
- Volunteer app is Expo in `mobile/`. Same email link, then assignments and chat. Confirmed on an iPhone with Expo Go against https://theoshift.com.
- Kept TheoShift APIs. Did not move chat to Mattermost or Matrix (D-TS-050).
- Next app screens: availability, documents, pinned announcement, early check-in. Then push. Stores last.
- qa-01 `STANDBY_URL` set to `https://green.theoshift.com`. Gate baseline must be the commit, not the annotated tag object.
- Release gate passed on BLUE before the switch: 5 suite tests plus 4 phone sign-in tests. qa-01 lockfile was dirty; cleared with checkout before the rerun.
- Urgent new feedback: 0.

## 2026-10-31

- Shipped v4.37.0 (`5d03f922`) then v4.38.0 (`84574e9e`). LIVE BLUE `10.92.3.24` CT 134. STANDBY GREEN `10.92.3.22` CT 132 synced. Switch #110.
- Phone app More: availability, documents, profile, early check-in, and My volunteers. My positions filters the oversight list. Count times show when assigned.
- A later position assignment receives documents that were published to everyone. Selected-only documents do not.
- My volunteers is not on the website. Dashboard, chat, documents, availability, profile, and early check-in already are.
- Release gates passed on standby. qa-01 lockfile was dirty once; cleared with checkout. Positions gate was clicking a hidden nav link; it now uses the event Positions link.
- Next gate needs qa-01 `STANDBY_URL=https://green.theoshift.com`.
- Urgent new feedback: 0.
- Next: add My volunteers to the website volunteer dashboard. FB-036 still blocked.

### Mid-day
- Shipped v4.39.0 (`9cbf69f8`). LIVE GREEN `10.92.3.22` CT 132. STANDBY BLUE `10.92.3.24` CT 134 synced. Switch #111.
- Staff Volunteers page opens one keyman or overseer's people. Check-in shows only when IVS is on.
- View-as on a phone uses the volunteer bar. Enter count shows that person's assignment. Opening an assignment shows the shift and oversight.
- Group counts store the volunteer who submitted. Older rows show the group's primary counter when no name was stored.
- Release gate passed. Schema change ran the smoke plus release-gate suite, then the new submitter tests. qa-01 lockfile was dirty; cleared with checkout.
- Next gate needs qa-01 `STANDBY_URL=https://blue.theoshift.com`.
- Urgent new feedback: 0.
- Next: FB-036 still blocked. Recommend a new session (v4.39.0 shipped).

### Mid-day (evening)
- Shipped v4.40.0 (`b2eb01cd`) then v4.41.0 (`08fc3d3a`). LIVE GREEN `10.92.3.22` CT 132. STANDBY BLUE `10.92.3.24` CT 134 synced. Switch #113.
- Assignment names open that station on Positions. Counter duty opens the count. Optional station diagram is one file, opened from the assignment.
- Lanyards keeps who had a badge after check-in. Badge 49’s earlier name was already cleared and is not in history.
- Release gates passed on GREEN before each switch. qa-01 lockfile was dirty; cleared with checkout. Schema change ran smoke plus the release-gate suite.
- qa-01 `STANDBY_URL` is `https://blue.theoshift.com`.
- Urgent new feedback: 0.
- Next: FB-036 still blocked. Recommend a new session (v4.41.0 shipped).

### Mid-day (counts)
- Not shipped. STANDBY BLUE `10.92.3.24` is `d3ee3165`. LIVE stays GREEN v4.41.0 (`08fc3d3a`).
- A submitted count is grey for the volunteer. Overseer, keyman, or event staff can change it.
- The next count opens one hour after the previous count time. Count times and view details refresh every 15 seconds.
- Roster Total, Active, and Inactive show the number once.
- Session progress counts a submitted zero and keeps group totals when station rows exist. Each assigned station has its own count.
- Urgent new feedback: 0.
- Next: check counts on https://blue.theoshift.com, then release. FB-036 still blocked.

## 2026-11-30

_Rolled from NOTES-TODAY.md_

---
date: 2026-11-08
purpose: Scratchpad for today's discoveries (promote on /end-day)
---

## Today

### Focus
- v4.42.0 is shipped and synced.

### Discoveries / Notes
- LIVE BLUE `10.92.3.24` and STANDBY GREEN `10.92.3.22` are both v4.42.0 (`0dffca3c`). Switch #114.
- Release gate passed on BLUE before the switch. qa-01 `STANDBY_URL` is `https://green.theoshift.com`.
- The phone app can enter a count. It is still Expo Go, not in the stores.

### Decisions to Promote
- 

### Blockers / Risks
- FB-036 stays blocked until age format, who can see age and photo, and photo storage are chosen.

### Links / Commands
- STANDBY: https://green.theoshift.com
- LIVE: https://theoshift.com

### Mid-day (2026-11-03)
- Store prep is on STANDBY GREEN (`7dce865f`). Privacy page is https://green.theoshift.com/privacy. LIVE https://theoshift.com/privacy is still 404.
- Android production build finished: https://expo.dev/accounts/corya92/projects/theoshift/builds/9365bfdf-f395-4380-b359-e6855981016b
- iOS build did not start. No Apple distribution certificate. Needs an interactive `eas build` signed into the Apple Developer account.
- Google Play still needs a Console app before `eas submit`.
- FB-036 still blocked.

### Evening (2026-11-03)
- Play internal testing is created. Opt-in link works in a new tab. “Item not found” was the Play Store account/tab, not a missing bundle.
- Service account is only for `eas submit`. Manual Play upload does not need it.
- Cloned “Attendants - Circuit Assembly with Branch Rep” kept October 31 shifts and copied no documents. Database repair moved 84 shifts to 2027-05-16 and copied 3 documents.
- Clone date dialog and “save start date moves shifts” are on STANDBY BLUE (`112d9eb3`), not LIVE.
- iOS still blocked on Apple Developer review. FB-036 still blocked.

### Mid-day (2026-11-04)
- v4.43.0 is LIVE on BLUE (`b9234509`). STANDBY GREEN has the phone branding (`8db1c4cd`). No traffic switch after that commit.
- Android version code 4 finished: https://expo.dev/accounts/corya92/projects/theoshift/builds/0fd17525-0fb5-417f-ad31-718b353d0549
- Bundle for manual upload: `/Users/cory/Downloads/theoshift-android-1.0.0-vc4.aab`
- `eas submit` failed. No Google service account key for non-interactive submit.
- Unbranded version code 3 build was canceled.
- Urgent feedback: 0. FB-036 and iOS still blocked.

### Afternoon (2026-11-04)
- App Store record is TheoShift, bundle `app.theoshift.volunteer`, SKU `theoshift`, team `S42AL6JZDB`.
- iOS 1.0.0 (5) was the first TestFlight build. Build 6 added Message someone. Build 8 is the chat-fix build and is submitted.
- Message someone 404 was LIVE missing `/api/events/.../chat/people`. Switch #117 moved LIVE to GREEN (`becb1ee4`).
- Both nodes synced to `becb1ee4`. STANDBY is BLUE `10.92.3.24`.
- Android 1.0.0 (6) finished: https://expo.dev/accounts/corya92/projects/theoshift/builds/acb57bbe-024a-4245-ab5f-1e0de3c883ee
- Phone push uses an Expo token on the existing chat subscription table. iOS push key is created. Android alerts still need that build installed.
- Urgent feedback: 0. FB-036 still blocked.

### Mid-day (2026-11-07)
- v4.44.0 is LIVE on BLUE (`6d4f26d3`). STANDBY GREEN `10.92.3.22` is synced. Switch #118.
- Lost-phone sign-out and the store review sign-in code are on the website. The review email and code are not saved yet.
- iOS 1.0.0 (9) finished and is not submitted: https://expo.dev/accounts/corya92/projects/theoshift/builds/0a11b84b-e30a-4746-bd61-7318604d184e
- Android 1.0.0 (6) is still not in Play internal testing.
- Urgent feedback: 0. FB-036 still blocked.
- qa-01 fallback `STANDBY_URL` should be `https://green.theoshift.com` after switch #118.

### Mid-day (2026-11-08)
- Tools tab opens website event and admin pages from the phone. Assignments and chat stay native. D-TS-055.
- Sign-in fix `411e040b` is on STANDBY GREEN `10.92.3.22`. LIVE is still v4.44.0 (`6d4f26d3`). Switch #118.
- iOS 1.0.0 (11) uploaded to TestFlight. Build 10 was the first tools build and does not have the sign-in fix.
- Android store submit did not start. Expo free Android builds are used up until 2026-12-01.
- Urgent feedback: 0 open. FB-036 still blocked.

### Later (2026-11-08)
- Chat alerts set the icon badge and show on the lock screen. Android uses a high-importance channel. On STANDBY (`a1bbec37`). D-TS-056.
- iOS 1.0.0 (12) is in App Store Connect. Live still sends the old alert payload until `/release`.
- Local Fastlane releases are in `mobile/`. D-TS-057. Android version code 5 is on the Play internal track (`245407d8`).
- iOS local upload did not run. This Mac has command-line tools only, no Xcode.
- STANDBY GREEN `10.92.3.22` is `245407d8`. LIVE is still v4.44.0 (`6d4f26d3`). Switch #118.
- Urgent feedback: 0 open. FB-036 still blocked.

### Mid-day (2026-11-08, afternoon)
- v4.45.0 is LIVE on GREEN (`a2840643`). STANDBY BLUE `10.92.3.24` is synced. Switch #119.
- Release gate on GREEN: 175 passed, 32 skipped.
- iOS 1.0.0 (13) uploaded to TestFlight from Terminal. `actool` deadlocks when Xcode is started from Cursor.
- Android version code 5 remains on the Play internal track. Not on the public store.
- Governance synced to `e85b8fa` (`ca86c165`). D-069: the next `/ship` uploads phone builds when `mobile/` changed.
- Urgent feedback: 0. FB-036 still blocked.

### Mid-day (2026-11-09)
- v4.45.1 is on STANDBY BLUE (`4cf4b85e`). LIVE is still v4.45.0 on GREEN (`a2840643`). Not switched.
- Oversight/Volunteer sign-in toggle is in the phone source. Maestro flow passed on the iPhone 18 Pro simulator and the Android emulator (`npm run test:phone`).
- iOS archive hangs in the thinned `actool` compile because `--bundle-identifier` is omitted. The same command finishes when the flag is added.
- Admin install of an `actool` wrapper failed: `mv` inside Xcode.app returned Operation not permitted. TestFlight is still build 13.
- Urgent feedback: 0 new. FB-036 still blocked.

## 2026-12-14

_Rolled from NOTES-TODAY.md_

---
date: 2026-12-06
purpose: Scratchpad for today's discoveries (promote on /checkpoint)
---

## Today

### Focus
- Checkpoint. No app code.

### Discoveries / Notes
- LIVE GREEN `10.92.3.22` is healthy at `15c6d86a` (version label 4.45.1). Switch #121.
- STANDBY BLUE `10.92.3.24` is down. `https://blue.theoshift.com` returns 502. SSH to `10.92.3.24` was unreachable.
- `main` is `da16e581`, a Cloudy-Work pin so `/checkpoint` is available. Not deployed.
- Urgent feedback: 0. New feedback: 0.

### Decisions to Promote
- 

### Blockers / Risks
- Do not deploy or run the release gate until BLUE answers.
- iOS archive still hangs in the thinned `actool` compile. TestFlight is still build 13.
- FB-036 stays blocked until age format, visibility, and photo storage are chosen.

### Links / Commands
- LIVE: https://theoshift.com
- STANDBY (down): https://blue.theoshift.com

## 2026-12-15

_Rolled from NOTES-TODAY.md_

---
date: 2026-12-14
purpose: Scratchpad for today's discoveries (promote on /checkpoint)
---

## Today

### Focus
- Shipped v4.46.1. Phone sign-in stays signed in after the Face ID prompt.

### Discoveries / Notes
- LIVE is BLUE `10.92.3.24`, STANDBY is GREEN `10.92.3.22`. Both are v4.46.1. Switch #123.
- iOS build 15 is in TestFlight. Android version code 9 is on the Play internal track. Version codes 7 and 8 were not uploaded.
- The release gate passed on https://blue.theoshift.com before the switch.
- The green sync deploy reported a health-check failure while the server was restarting. Green then served 4.46.1.
- Agent Android builds need Android Studio's JBR as `JAVA_HOME` and `ANDROID_HOME=~/Library/Android/sdk`.

### Decisions to Promote
- D-TS-060: oversight phone tabs are Events, Volunteers, Positions, and Help. Chat alerts use a volunteer session only.

### Blockers / Risks
- FB-036 still blocked on age format, visibility, and photo storage.
- Do not upload iOS build 15 or Android version code 9 again.
- Oversight navigation (`5ab17a8a`) is on STANDBY GREEN only. The phone still needs a new store build before those tabs appear.
- Face ID was not tried on a device yet.

### Links / Commands
- LIVE: https://theoshift.com
- STANDBY: https://green.theoshift.com
- Release: https://github.com/heybearc/theoshift/releases/tag/v4.46.1 

## 2026-12-18

_Rolled from NOTES-TODAY.md_

---
date: 2026-12-15
purpose: Scratchpad for today's discoveries (promote on /checkpoint)
---

## Today

### Focus
- Event menu and Slack-style chat (emoji and GIF) are on STANDBY. LIVE stays v4.47.1.

### Discoveries / Notes
- LIVE is BLUE `10.92.3.24` v4.47.1 (`9bf56906`). STANDBY is GREEN `10.92.3.22` at `2e6f4a6a`. Switch #125.
- iOS build 17 and Android version code 11 are the v4.47.1 store builds. Do not upload them again.
- Hide the in-page section switcher only under `theoshift-app-menu`. Build 17 only sets `theoshift-app`.
- GIF search is GifJif. The message stores the HTTPS URL. `/api/chat/gifs/file` proxies the bytes.
- qa-01 dirties `package-lock.json` when `package.json` and the lockfile version fields disagree.

### Decisions to Promote
- D-TS-061 and D-TS-062 recorded in this checkpoint.

### Blockers / Risks
- FB-036 still blocked on age format, visibility, and photo storage.
- QR print stays blocked inside the phone web view.
- Installed store builds do not show the hamburger or the phone GIF composer until the next `/ship`.

### Links / Commands
- LIVE: https://theoshift.com
- STANDBY: https://green.theoshift.com
- Release: https://github.com/heybearc/theoshift/releases/tag/v4.47.1

## 2026-12-19

_Rolled from NOTES-TODAY.md_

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

## 2026-12-23

_Rolled from NOTES-TODAY.md_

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
