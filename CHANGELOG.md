# Changelog

All notable releases of **Sublevel Three** (red-ink). Combat tuning details live in `TUNING_LOG.md`. **Sprint 11 (photo avatar) was skipped** by project decision.

From Sprint 14 on, each entry is a short summary; `TUNING_LOG.md` has the measured numbers and what each change took, and `BACKLOG.md` the ranked list the sprints came from.

## Sprint 31: first-time hints, medal goals and rewards, controls card, save codes (PR pending)

- One-shot hints for the red mark, the stamina bar and a refused press.
- Medals become goals: count and next reward on the title and dossier, NEW marks, gold shoes at 9 medals, gold hand wraps (and warmer lights) at 18.
- One `G.mode` replaces three flags reset by hand.
- A controls card from the title and the pause menu; a save code to move progress between devices; phone vibration through the Rumble slider; two or three phrasings per voice line, and clip lists for your own recordings.
- Five tests that passed while wrong now check the real thing; a page weight budget in CI; `npm run probes`.

## Sprint 30: ambience without looping noise, sixth backlog look (PR 29, 2026-11-06)

- The ambience is a hum and a crowd that answers blows, not filtered noise; the whoosh is a swept band, not white noise.
- Medals respect difficulty and Autoplay (save v4), a pad can start and keep the music alive, a loading watchdog, a calmer crash catcher, training offered after a loss.

## Sprint 29: training room, medals, cues, a limiter, CI hygiene (PR 26, 2026-11-06)

- Training room with a dummy and live move costs; three medals per bout; tells you can hear; dodge, low-health and foe-stamina cues; a limiter on the master bus; 44 px touch targets; QA tools split out of the regression install; the engine checked against a rebuild in CI.

## Sprint 28: the foes answer a string of jabs (PR 25, 2026-11-04)

- `JAB_READ`: a foe who has seen you attack answers the next jab; foe health retuned. The bout table moved to 90.5 / 69.0 / 40.5 / 37.0 / 30.5 / 21.0.

## Sprint 27: a fifth look, ten defects fixed (PR 24, 2026-11-04)

- Held Esc and Enter no longer run through cards, input is cleared on pause, two tabs keep each other's progress, the voice stops on pause, stored values are validated, and a crash shows a card instead of a frozen frame. The regression cannot hang and fails on page errors.

## Sprint 26: a fourth look at the play flow (PRs 19 and 20, 2026-11-03)

- A second pass with one change per fighter, a save version with migration, Continue on the title card, movement by key position on any layout, Dependabot and an audit workflow, a share preview, and `AGENTS.md`.

## Sprint 25: the ten best-ranked backlog items (PRs 16 and 17, 2026-11-03)

- Practice mode, Easy offered after three losses, a local playtest log with export, the Italian text completed, a toggle to block, a WebGL failure card, a pad unplug pause, and tests before the Pages deploy.

## Sprint 24: a male voice, autoplay, punch stats (PR 15, 2026-11-03)

## Sprint 23: Esc everywhere, 80s synth, a voice that says FIGHT (PR 14, 2026-11-03)

## Sprint 22: a silent splash, real music, spectators, an opponent dossier (PR 13, 2026-11-02)

## Sprint 21: fonts served from the page, Reset progress (PR 12, 2026-11-02)

## Sprint 20: exit, credits, a calmer sound, K and L (PR 11, 2026-11-02)

## Sprint 19: clothing against the floor (PR 10, 2026-11-02)

## Sprint 18: camera angle, hit feel, believable fighters (PR 9, 2026-11-02)

## Sprint 17: a different place for each bout (PR 8, 2026-11-02)

## Sprint 16: shading on the skinned fighters, nobody matches (PR 7, 2026-11-02)

## Sprint 15: a skinned CC0 fighter (PR 5, 2026-11-02)

## Sprint 14: camera and frame rate (PR 4, 2026-11-02)

## Sprint 13 — Curve, fullscreen, audio (2026-11-01)

- Monotonic bout 4–6 tuning (200 fights, seed 1, normal): Voss 36%, Chen 30%, Halvorsen 22%; bouts 1–3 unchanged.
- Mobile auto fullscreen on first bout-start gesture; `sublevel-fs` opt-out; standalone-capable meta tags.
- Audio: 19 CC0 clips (hit pools, dual fight stems, hub/dock beds); `audioMetrics()`; `samples.js` +380 KB.
- Regression 22/22 including audio variants and fullscreen pref reload (`file://`).

## Sprint 12 — Release and QA (2026-11-01)

- Headless regression suite: `node tools/regression.mjs` (20 checks: title, bouts 1–6, hub, dock flow, win/lose, restart, keyboard, gamepad, touch, GLB avatar, draw/mesh budget, offline `file://`).
- Device matrix: `docs/DEVICE-MATRIX.md`.
- Lighthouse + axe probe: `node tools/lighthouse-a11y.mjs` (axe via CDN injection; Lighthouse accessibility/best-practices when Chrome completes on host).
- Offline zip builder: `node tools/offline-zip.mjs` → `dist/sublevel-three-offline.zip` (not committed).
- Document structure: `lang="en"`, `charset`, `role="main"`, card stamp contrast for WCAG.
- Balance logged for bouts 4–6 (measure only): Voss 95%, Chen 75%, Halvorsen 2% (200 fights, seed 1, normal).

## Sprint 10 — Pause, restart, accessibility polish

- Esc / gamepad Start pause; restart bout restores HP.
- Less-motion toggle (`sublevel-motion`); first-run control strip (`sublevel-tut`).
- Enemy HP bar pattern; 844×390 start button visible; name/key contrast 14.16.

## Sprint 9 — Story and structure

- Six-bout campaign with renamed floors; hub rule board; loading-dock sabotage beat after Dock Four.
- English / Italian strings from one `STR` table (≤55 words per card).
- Outfit and arena unlocks via `sublevel-progress` with safe `localStorage` reads/writes.

## Sprint 8 — Audio

- Generated hits and music stems; ducking; mute and volume sliders persisted (`sublevel-sfx`, `sublevel-music`, `sublevel-mute`).

## Sprint 7 — Lighting and crowd

- Cold key / sodium bulbs; merged crowd boxes; exposure and contrast tuning.

## Sprint 6 — Animation

- Breath, walk, hit direction, knockdown variants, bruise buildup.

## Sprint 5 — AI personalities

- Reyes teaches, Dag punishes whiffs, Pike echoes last three attacks.

## Sprint 4 — Seeded balance

- Median bot benchmarks (Reyes ~90.5%, Dag ~67.5%, Pike ~44% on seed 1, normal).

## Sprint 3 — Combat numbers

- Jab / heavy timings, hitstop, block chip, counter damage.

## Sprint 2 — Input

- Buffer, dodge cooldown, dead zone, remappable keys (`sublevel-binds`), rumble slider, touch layout.

## Sprint 1 — Performance

- Tree-shaken Babylon.js bundle, merged static meshes, viewport meta, quality ladder.
