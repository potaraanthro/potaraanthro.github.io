# AUDIT.md: baseline of `main` (round 7), nothing changed

Run: Chrome 1440x900 and 390x844 (touch) against a local server, software GL (swiftshader), no GPU, 2 CPU cores. Frame rates below are therefore pessimistic. Re-measure on a real machine before any decision that depends on them.

## Sizes
- `index.html`: **14.75 MB** (15,466,266 bytes). Under the 16 MB budget by 1.25 MB. (The separately packaged 17.95 MB copy attached in chat is not the baseline; decision: the live file is v19.)
- Packed sub-pages: 12.09 MB of that, in 15 packs: world 1.96, train 1.81, tape 1.78, quest 1.48, svc 1.15, fra 0.83, mp4 0.79, bt_world 0.37, pass 0.34, viz 0.33, battle 0.32, bt_play 0.27, flip 0.27, bt_train 0.22, bt_charm 0.19 MB (base64 sizes).
- Repo total about 69 MB: `play/` 19 MB (a separate copy of the game, partly duplicating `world`), `video/` 6.3 MB, `img/` 0.2 MB.
- 30 inline base64 blobs over 20 KB.

## Console and network (Act 1, Act 2 and all six earring pages, both viewports)
- Console errors: **0** on desktop and mobile across all 68 shots per viewport.
- Warnings: `THREE.WARNING: Multiple instances of Three.js being imported` (the shell loads three r128 and the earring FX load r187; wasteful and a risk for WebGL state); GPU stall due to ReadPixels (software GL artefact, also worth checking on a real GPU).
- Failed requests: none.
- Load: desktop 2.4 s, mobile 0.8 s to `load` locally (production over the network will be much slower for a 14.75 MB file).

## Frame rate (software GL, 1 s samples; min / average)
| Phase | Desktop | Mobile |
|---|---|---|
| Act 1 (heartbeat story, TV) | 9 / 16 | 24 / 51 |
| Act 2 (drawing board to earrings) | 49 / 60 | 60 / 61 |
| Earring sub-pages | 15 / 31 | 38 / 48 |
Software rendering, so pessimistic. Relative picture: Act 1 on desktop (full-width synthwave backdrop, three.js, TV scene) is the heaviest part; Act 2 is light. Re-measure on a real machine.

## Where a scene could crash (read from code, not reproduced, plus one observed)
0. **Observed:** on both viewports the "Back to the menu" button was not found on three earring sub-pages (Meeting room transformation, Company avatars, Future Role Accelerator), so the driver fell back to Escape. They may use a differently worded button, or have no way back besides a keyboard key. Check by hand; if there is no visible way back it breaks the "never crash" rule.
1. Company avatar sequence: depends on `window.__blob('flip')` and on the iframe pack loading; there is a 14 s safety net into the battle but a failed `a3Open` only falls back to `avReset()`. If the pack fails to inflate there is no visible "End of tape" message.
2. All sub-pages are inflated at runtime with an embedded `tiny-inflate`. A decode failure leaves an empty iframe; no error boundary or skip is visible in the shell.
3. Three.js loaded twice (r128 and r187) in the same page.
4. Videos (TV channels, battle clips): poster fallback exists for the TV, but there is no animated WebP fallback for the four battle clips.
5. Fonts load from fonts.googleapis.com in the shell, tape, svc and world. Offline or blocked, text falls back to system fonts and layout shifts.
6. `play/` and the in-page `world` pack are two copies of the same game; they can drift apart.

## Breaks of the rules in CLAUDE.md
Look (all confirmed by reading the CSS):
- **Palette**: the shell is synthwave purple (`--paper #140A26`, `--verm #B983FF`, `--cyan #4FE3D6`), not the navy/azure/ice tokens. Only a handful of CLAUDE.md tokens appear: `#050816` once in the shell, `#7DE9FF` three times in the tape. Decision needed (open flag 20).
- **Fonts**: the shell uses Michroma, Bodoni Moda, Cormorant, Tilt Neon, IBM Plex Mono, Pixelify Sans, Press Start 2P. Services use Unbounded, Space Grotesk, JetBrains Mono, Fraunces. The tape/world use Archivo, Permanent Marker, Silkscreen, Special Elite, VT323, plus Syne/Instrument Sans/DM Mono. Syne, Instrument Sans and DM Mono are only in the tape/world. Four-plus type families per sub-page, none self-hosted.
- **Glitch after the drawing board**: not checked (Act 2 not played).
- **Match cuts on the heartbeat line**: the shell uses the line well in Act 1. The TV, tape and drawing board transitions are cuts and crossfades; not yet confirmed as match cuts.

Engineering:
- No `src/`, no `data/script.json`: dialogue is hard-coded in the shell and every pack.
- No error boundary per scene; no "End of tape" skip.
- `prefers-reduced-motion` is handled in places (avatar sequence, a2 CSS); not confirmed everywhere.

Story (Act 1 verified, later acts read from code):
- Visitor acts within 10 seconds: Act 1 is scroll only until the TV; the first real decision is after about 40 scroll steps. Breaks the rule.
- "What's included" lists: the services menu is a tick-box list of 11 services with hooks and team lists; this is the pattern the rules forbid.
- Every level ends on its own artefact, and the finale collects them: not present; the tour ends on a summary ("You explored: ...").

Copy rules:
- Subscription / licence wording: **no breach found**. The tape says "We don't sell models, licences or seats" and "on the licences you already pay for", which matches the rule. One quest line mentions "IT approves the ... licence" (the client's own licence), fine.
- `// DRAFT` markers: 1 found in the tape pack, 0 in the shell, svc and fra. Unapproved lines are therefore mostly unmarked; a pass is needed to mark them.
- Proof points and statistics: **not yet audited**. The regex pass was inconclusive (CSS noise). Next pass should list every number, claim and named person ("Elmi Ali", "Yasin Hayow") against the approved credentials.

## Story notes from playing Act 2
- Skipping the tape works, but Nixy then says "You skipped the tape before, so I don't know your challenges yet." The earrings are generic, so the personal path is lost. The skip button appears at the TV, so a visitor can bypass the whole tape without seeing it.
- The earring menu is six earrings with no cost, no consequence and no artefact: it is a menu, not a level.

## Gaps in this audit
- The tape itself (about 8 minutes), the tour and the quest levels were not played.
- Frame rates are software-rendered.
- No sound, no real phone.

## Baseline tooling (added on this branch, no site code changed)
- `npm run qa`: plays Act 1, skips the tape, plays Act 2 and opens all six earring pages at both viewports (touch swipes handled through the site's own scroll engine on mobile); 68 JPEGs per viewport in `qa/shots/`, `qa/report.json`, contact sheets; exits non-zero on console errors.
- `npm run dialogue` (`tools/extract-dialogue.mjs`): rebuilds `docs/DIALOGUE.md`.
- `npm run film`: stepped scroll, frames stitched to `qa/film/baseline.mp4` (FILM_SECS=40 used).
- `npm run export`: reports `index.html` size vs the 16 MB budget and per-pack sizes.
