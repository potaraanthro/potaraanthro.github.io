# BEATS.md: the homepage as it is on `main` (baseline for Prompt 1)

Scope and honesty note. Source: `index.html` (15.47 MB) and the 15 packed sub-pages inside it. Updated after the second pass: **Act 1, Act 2 (via "Skip tape"), and all six earring sub-pages were played and screenshotted at desktop and mobile** (`qa/sheet-desktop.jpg`, `qa/sheet-mobile.jpg`; 68 shots each). Still NOT played: the tape itself (the roughly 8-minute "found tape" iframe), the full tour, the quest levels and the battle beyond its first screen. Every line of copy is now extracted to `docs/DIALOGUE.md` (about 3,700 lines, heuristic, some noise). Nothing here has been changed in the code.

Decision (Yasin, 21 Dec): the live file IS v19. This repo's `index.html` is the baseline and the spine. The 17.95 MB file attached in chat is packaged differently (small shell, `window.__B64` payloads) and is kept in `reference/` on his PC only; it is not used here.

## How it works
- One page, `main#journey`, a tall scroll track driving a fixed `#stage`. Desktop scrolls natively (wheel engine); phones use a touch scroll engine, so window scroll height is 0 on mobile.
- Story clock: hero hold (3.9 units desktop, 1.3 touch) + 7 chapters (Act 1) + Act 2 beats + tour stations. 360vh per unit on desktop, 160vh on touch. Total desktop scroll height 73,224 px at 1440x900.
- Sub-pages are deflated base64 packs injected into iframes on demand: tape, quest, svc, viz, pass, train, battle, fra, world (+ 4 battle clips, a flip sprite and an mp4).

## Act 0 and Act I: "History rhymes" (played, desktop timings)
| # | Beat | Desktop units | Visitor action | On screen |
|---|------|---------------|----------------|-----------|
| 0 | Hero hold | 3.9 | scroll | POTARA wordmark, "Future Workplace Consulting", synthwave sun, flat heartbeat line, "Scroll" hint |
| 1 | The pulse | 4.2 | scroll | Line wakes into ECG, BPM counter ("36 BPM, weak, irregular") rises, stick figure stands up out of a beat |
| 2 | By hand | 1.8 | scroll | Figure digs by hand |
| 3 | The plough | 2.4 | scroll | Plough, ox, caption "History doesn't repeat..." then "...but it does rhyme." |
| 4 | The tree | 2.8 | scroll | Seed, sapling, full tree, caption "The cycle of life, death and life again." |
| 5 | Innovation, redundancy, evolution | 3.4 | scroll | Cart, then steam train; three-word caption, "evolution" highlighted |
| 6 | Today | 1.9 | scroll | Heartbeat returns, caption "Where are we in this cycle today?", then SIGNAL LOST flatline |
| 7 | Channel 1970 | 2.2 | scroll; "Skip tape" appears | 1970s TV cycles channels (diner, band, office), hand on the dial; "Start the tape" button |

Captions are timed in `#caps` (`data-a`/`data-b` seconds). Each has two "echo" strings that ghost behind it (REPEAT, RHYME, LIFE DEATH, NEW OLD, WHERE TODAY).

## Act II: the tape and the drawing board (read from code)
- Tape (`pk-tape`, "Nixy's World: The Tape", 2.8 MB unpacked): analog-horror "old ways" iframe inside the TV. Headings found: "Which of these challenges is your organisation facing?", "Pick your look", "Work hard, play hard.", "Onboarding", "Bench", "Pipeline", "Beat the...", "What does your organisation need to...", "Six ways in.", "A call with...", "Rosenshine's...", "Where agents slot into...", "Interventions that...", "Transcript". Challenge picker ids: face, room, deck, train, sterile, admin; these map to services via `PICK2SVC`.
- Act 2 scroll beats (`A2B`, desktop units): Drawing board 1.0, The swing 4.6, Company avatar 1.4, Collective 2.0, The collective 0.3, Who we are 1.8, The dream 1.2, The helix 2.8, The hoop 1.5, Six threads 1.7, Six services 1.3, A star 1.1, Closer 1.4, Nixy returns 1.6, Your earrings 1.4.
- Nixy (`#nx`, `#dlg`) speaks in a dialogue box with options (`#dlgOpts`). Branches: User Adoption Programs (uap), Intelligence Tailoring (it).
- Services (11 ids in `SERVICES`): Training content, Training & workshops, Workshops, Meeting room transformation, Virtual masks, Client Etiquette Generator, Company avatars, Digital avatars, Art of the possible webinars, Prototype accelerators, Future Role Accelerator.
- "Your earrings": six earrings to choose from. Choosing Company avatars plays a 7-line Nixy sequence (see below), then the battle ("A wild FOUNDER appeared").

### Company avatar sequence (verbatim from `AV_LINES`)
0.00s "Wait... where's everyone going?!" / 1.05 "Ooh! It's glowing! Is it meant to do that?!" / 1.95 "It's CRACKING! Is it... is it HATCHING?!" / 2.85 "IS THAT A PERSON?!" / 3.75 "A FRONT FLIP?! Did you SEE that?!" / 5.50 "Okay. Okay okay okay. I think I know who this is..." / 6.75 "It's... it's...!!". Burst at 2.75s, sprite flip ~4.7s (56 frames at 12 fps), then `a3Open('avatar')`. Safety net opens the battle at 14s. Skip, Escape, Enter, Space all skip.

## Act III: the tour and the sub-games (read from code)
- Tour: a canvas track of stations Nixy walks along, one per scroll step, with a breadcrumb and progress bar. Ends on "THAT'S THE TOUR", "You explored: ...", "Every project is shaped around your organisational dreams."
- Sub-pages launched from the earrings/tour: quest (Potara Quest, levels 1 to 5+ with an `EMBED` mode), svc (Services), viz (Room 3.02 Visualiser), pass (Holographic Access Pass), train (Training Day), battle, fra (Future Role Accelerator), world (Nixy's World game).

## Played in the second pass (what the screenshots show)
Skipping the tape (button "Skip tape" appears at the TV) jumps to Act 2, in this order:
1. Typewriter line "Let's go back to the drawing board." then the letters fall and a small "P" appears.
2. Pixel "POTARA" wordmark builds, then "FUTURE WORKPLACE CONSULTING".
3. Yasin's founder card ("YASIN, FOUNDER, digital transformation specialist and qualified teacher") and Nixy appears bottom-left with a dialogue box ("Hi! I'm Nixy, Potara's company avatar").
4. Two baubles, CREATIVE and TECHNOLOGISTS, branch into sub-roles (musicians, graphic designers, filmmakers, actors, cyber security, data scientists, cloud). Nixy: "Potara is a collective of creative technologists", "Our common goal is to build our dream of the future of work."
5. Pixel city and sunset, a gold-and-pink helix, a hoop, orbit rings ("six threads"), a star.
6. "Each project is unique to your organisational dreams."
7. The six earrings hang from a rail: Virtual masks, Meeting room transformation, Client Etiquette Generator, Training & workshops, Company avatars, Future Role Accelerator. A UFO crosses. Because the tape was skipped, Nixy says: "You skipped the tape before, so I don't know your challenges yet." and offers "Rewind the tape". Hint: "Click any earring to see it in action, or rewind the tape and tell me what's hurting."

Earrings (each opens a full-screen sub-page with a "Back to the menu" button):
- Virtual masks: "THE PROBLEM · THE FACES PROBLEM", a grid of 12 faceless standup participants (named, dated "MON JAN 05 1987", REC timer), "Smile at 9:00."
- Meeting room transformation: "MEETING ROOM TRANSFER..." panel with a 45:00 timer, a 3D boardroom, "10:00 · NO SIGNAL. Helena is looking at an empty room.", a choice "The wrong cable... No signal. What do you do?" with three options.
- Client Etiquette Generator: "THE PROBLEM · LEGACY MEETING ROOMS", "The far end can hear you. You cannot hear the far end." / "Please repeat after the tap."
- Training & workshops: "THE PROBLEM · OUTDATED TRAINING C...".
- Company avatars: the 7-line Nixy hatch sequence, then the battle: "A wild FOUNDER appeared", a pixel founder on a purple stage, FOUNDER HP bar, Nixy's options box.
- Future Role Accelerator: opens `fra`, a separate large sub-page (0.83 MB packed).

Timings in the act 2 run (desktop scroll height 154,548 px; mobile 51,720 virtual px, versus 73,224 and 17,825 for Act 1 alone).

## Not yet played or extracted
1. The tape itself (press "Play the tape"; about 8 minutes of found-tape scenes and the challenge picker). Its copy is in `docs/DIALOGUE.md` under `tape`, but the order and triggers are not mapped.
2. The tour stations after choosing challenges, the quest levels and the full battle.
3. Which lines in DIALOGUE.md are visible copy and which are code noise: needs a read-through before it is turned into `data/script.json`.
