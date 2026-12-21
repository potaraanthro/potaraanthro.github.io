# Potara: final cut

## What this is
History Rhymes Remix v19, refined into Potara's final interactive site. Spine: Act 0 cold open, Act I history rhymes, Act II the tape (the old ways), the break-out, Act III orrery and levels, finale.

## Story rules (never break)
- The visitor acts within 10 seconds of any new scene.
- One sentence of setup, then a decision.
- Every level: moment, person at stake, your move, consequence, something you made, one ask.
- One visible cost per level. Choices change something. No "what's included" lists.
- Every level ends on its own artefact. The finale collects them into the visitor's file.
- Visitor is hero, Nixy guides, Yasin reacts. Human in charge, always.
- Never write copy implying subscriptions, licences or platform fees.
- Never invent clients, proof points or statistics. Mark any new copy // DRAFT.

## Look
- Three worlds: history (line art), old ways (analog horror), future (dawn). No glitch after the drawing-board line.
- Tokens: void #050816, night #0A0F2A, azure #3E8CFF, ice #7DE9FF, violet #8C6CFF, blush #FF8FB3 (people only), mint #5EF0C0 (success only), pearl #EEF2FF.
- Type: Syne, Instrument Sans, DM Mono; Pixelify Sans and Press Start 2P only in dialogue boxes and HUD. Self-host the fonts.
- One glowing thing per frame. Match cuts on the heartbeat line, not fades.
- Easing: enter cubic-bezier(.22,1,.36,1); scene moves cubic-bezier(.65,0,.35,1). Durations 180, 320, 600, 1200 ms.

## Engineering
- Source in src/ (scenes/, data/script.json, styles/tokens.css). Build outputs dist/ (web, lazy-loaded) and dist/potara-single.html (offline).
- Single-file budget: 16 MB. Report the size after every build.
- All dialogue in data/script.json, never hard-coded in scenes.
- Never crash: every scene wrapped in an error boundary; video falls back to an animated WebP or still; WebGL falls back to 2D; a failed scene skips to the next with "End of tape".
- prefers-reduced-motion respected everywhere.

## Done means
- npm run qa passes: Playwright at 1440x900 and 390x844, a screenshot per beat into qa/shots/, zero console errors (ignore blocked web fonts in the sandbox).
- You have looked at the screenshots yourself and checked the sleekness checklist.
- You list anything you could not test (real phone, sound).
