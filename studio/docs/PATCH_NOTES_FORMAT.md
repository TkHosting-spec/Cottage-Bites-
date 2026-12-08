# PATCH NOTES: the @themhos series format

**One-line pitch:** your life runs on an operating system, and it has bugs. Every episode finds one bug, shows why it happens with a single physical metaphor, and installs a patch you can use today. The audience files the bug reports.

This is the house brand taken literally. We are **Millionaire Habits OS**, so we don't give "motivation". We ship patches.

---

## 1. Why this format works

| Lever | How Patch Notes uses it |
|---|---|
| **Instant self-recognition** | Every episode opens on the viewer's own inner voice ("I'll start Monday.") labelled as a bug. They think "that's me" in under 3 s. |
| **No shame, so they share** | A *bug* isn't a character flaw. It's a fixable system fault. People comment "I have this bug" and tag friends, which they won't do for "you're lazy". |
| **Clear payoff contract** | Every video promises one patch. Viewers learn the format pays off, so they stay to the end. |
| **Collection and return** | Numbered bugs (#001, #002…) and a version number that rises with each episode. People binge the back catalogue and come back for the next number. |
| **Audience-written series** | The closing line asks for their bug. The best one gets patched next. Comments become the writers' room and the engagement loop. |
| **Owned language** | "Patch installed", "What's your bug?", "Running v1.14". The vocabulary belongs to @themhos, the way a catchphrase belongs to a show. |

---

## 2. Episode anatomy (≤70 s, about 150–165 words)

All of it sits inside the **house chassis**: one continuous gliding camera, floor line across the bottom, headline at the top, brand stars at the edges, house palette, crown end card.

| Time | Beat | What happens |
|---|---|---|
| 0–3 s | **BUG** | Inner-voice quote + bug number. The first frame is already moving: the object is mid-action, with no fade from black. Headline = the quote. |
| 3–15 s | **SYMPTOMS** | Three everyday specifics, as a list of three ("Sunday night… Monday… by Wednesday…"). One object beat per line. |
| 15–35 s | **ROOT CAUSE** | The single hero metaphor acts out *why* the bug happens. The viewer gets it before the voice says it. Narrator opinion: "Here's how I see it." |
| 35–55 s | **PATCH** | One concrete, tiny fix they can run today. Not a mindset; an instruction. The metaphor re-runs with the patch applied and behaves differently. |
| 55–63 s | **RESULT** | What the patched system looks like after 30 days or a year, plus one dry joke. |
| 63–70 s | **INSTALL + CALL** | "Patch installed." Then "Tell me your bug. The best one gets patched next." Crown end card. |

**The rule that makes it work:** the same metaphor plays twice, once broken and once patched. The viewer sees the fix work. That before/after is the format's engine.

---

## 3. Series signatures (what repeats on purpose)

Only **three** things recur, and all are small. This keeps the series recognisable without breaking the NO REPEATED ELEMENTS rule.

1. **The bug stamp.** "BUG #014" appears for about 1.5 s in the opening, small, above the headline, then dissolves. No persistent HUD.
2. **The patch chime.** A soft two-note rising tone (Electric Blue glow sweep on the hero object) at the moment the patch is applied. It sits under the house score: the series' audio logo.
3. **The spoken close.** "Patch installed." Then the comment call.

Everything else rotates (section 4).

---

## 4. Rotation system (never the same video twice)

Each episode draws one option from each deck. **No two consecutive episodes may share an option in any deck**, and no hero object repeats within 10 episodes.

| Deck | Options |
|---|---|
| **Bug class** | Time · Money · Focus · Self-image · Energy |
| **Opening type** | Inner-voice quote · "Right now you're…" call-out · A number · A blunt question |
| **Metaphor mechanic** | Physics (falls, tips, balances) · Growth (copies, compounds) · Leak (drains, slips away) · Build (assembles, stacks) · Race (two paths, two speeds) |
| **Camera path** (inside the one gliding camera) | Descend · Lateral track · Slow orbit · Push-through · Rise |
| **SFX family** (score stays the house score) | Paper and ink · Glass and water · Metal and coins · Wood and clicks · Air and cloth |
| **Result framing** | 30 days · 1 year · 10 years · "by Friday" |

Run log: record each episode's picks in `studio/docs/PATCH_NOTES_LOG.md` before scripting, so the next episode can be checked against it.

**Cadence:** Patch Notes is the flagship slot, one episode a day. The other four daily shorts stay outside the series, so the feed never turns into five bug reports in a row.

---

## 5. Craft spec

- **Voice:** house Algenib read, with house pace, the motivational-mentor delivery and narrator POV ("Here's how I see it"). Dry humour once per episode, max.
- **Sound:** house score, one steady section. Series SFX family per the deck. The patch chime is the only signature sound.
- **Visuals:** one metaphor per shot and a new beat every 2–3.5 s. Objects are large and centred over dark space, in monochrome glow. The patched state is the only moment Electric Blue floods the object.
- **Typography:** house headline at the top, saying exactly what the voice says. The bug number uses tabular figures. No concept-word cards.
- **Transitions:** fluid only, carried by the continuous camera. No glitch, pinch, zoom-pulse or beat-bump, even though it's "software" themed.
- **No people:** objects only (phone, calendar, bed, notebook, jar, coins, bars, lamp).
- **Post title:** `Bug #001: "I'll start Monday"`. The cover frame is the bug number large and the hero object mid-action.
- **Caption CTA:** "What's your bug? Best one gets patched next."
- **Delivery:** `match_first2.sh` after render. Check it's ≤70 s.

---

## 6. Pilot: Bug #001, "I'll start Monday"

Picks: Time · inner-voice quote · Race · Lateral track · Paper and ink · 1 year. About 150 words.

| # | Voice | Visual beat(s) |
|---|---|---|
| 1 | "I'll start Monday." If you've said that this week, you've got bug number one. | Wall calendar; every Monday glows, every other day dark. BUG #001 stamp. |
| 2 | Here's what it looks like. Sunday night, the plan is perfect. | A notebook page fills with a neat plan, ticking itself. |
| 3 | Monday, one thing goes wrong. By Wednesday, you're waiting for next Monday. | One ink blot lands; the page tears out and floats away. The calendar slides to the next glowing Monday. |
| 4 | Here's how I see it. The bug isn't laziness. You only let yourself start on a clean page. | A stack of blank pages; a hand-less pen hovers, refusing to write on a marked sheet. |
| 5 | And life never hands you a clean page. | Every page that drops onto the stack already has a smudge. |
| 6 | So one missed day doesn't cost you a day. It costs you a week. | **Hero metaphor, broken:** a progress bar fills to 40 %, one red tick, and it snaps back to zero. Repeat. |
| 7 | Here's the patch. Start in the middle. Tuesday at four counts. Half a workout counts. One page counts. | Three objects tick in: clock at 4:00, half-filled bottle, single page. |
| 8 | Miss a day? Don't restart. Resume. | **Hero metaphor, patched:** same bar, same miss; it pauses and continues from 40 %. Patch chime; the bar glows Electric Blue. |
| 9 | Run that for a year, and the weeks you spent waiting become weeks you actually did the thing. | Twin bars race across 52 week marks: "restart" barely moves, "resume" reaches the end. |
| 10 | Monday's a lovely day. It just doesn't need to be your start button. | The glowing Mondays on the calendar dim to match the other days. |
| 11 | Patch installed. Tell me your bug in the comments. The best one gets patched next. | The bar settles on the floor line. Crown end card. |

---

## 7. First ten bugs (slate)

| # | Bug (inner voice) | Class | Hero metaphor (broken → patched) |
|---|---|---|---|
| 001 | "I'll start Monday." | Time | Progress bar that resets → one that resumes |
| 002 | "Just checking my phone." | Focus | Phone on the pillow reeling in clock hands → phone face-down, hands stay |
| 003 | "I deserve this." | Money | Coins slipping through a grate on payday → grate closed, coins first to a jar |
| 004 | "I'll do it when I feel like it." | Energy | Flywheel that won't spin until pushed → three small pushes, it spins itself |
| 005 | "It's not good enough to post yet." | Self-image | Unshipped boxes pile up in a corridor → one imperfect box shipped, travels far |
| 006 | "I'll save what's left." | Money | Glass filled after the jug pours elsewhere (dregs) → glass filled first |
| 007 | "One more episode." | Energy | Battery drains overnight, starts the day at 30 % → charges, starts at 100 % |
| 008 | "I'm too busy." | Time | Calendar blocks stacked until the jar overflows → big rocks first, sand fits around |
| 009 | "I'll invest when I understand it all." | Money | Seed packet on a shelf while the clock runs → seed planted, tree grows beside the clock |
| 010 | "I'll remember it." | Focus | Ideas float up and pop like bubbles → caught in a notebook, pages thicken |

Later slates come from the comments ("What's your bug?").
