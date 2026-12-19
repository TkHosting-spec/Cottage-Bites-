# Design notes for Proof

From a short video on Apple-style app design rules (client reference, 19 Dec 2026), shown with the study app Ludus.

## Rule 1: Don't create extra tabs
- Every bottom tab has to earn its place. If two areas do related jobs, merge them into one tab with a switch at the top. (Ludus put Library and Flashcards together instead of giving each its own tab.)
- In Proof: Score, Learn and the roadmap are already one **Goals** tab (Roadmap · Today · Lessons · Progress), and Leagues, Feed and People are one **Community** tab. Before adding a sixth tab, put the feature inside an existing one.

## Rule 2: Don't make people guess what icons mean
- Custom or playful icons with no words (the example: a row of cute tab icons where nobody knew what two of them did) leave people confused.
- Always pair icons with a plain label, or use well-known symbols. No mystery icons.
- In Proof: every tab has a text label, and every icon-only button has a spoken name for screen readers (e.g. "Add a stepping stone", "Activity", "Your profile").

## Rule 3: Progressive disclosure
- Show only what's needed right now, and reveal more as the person goes deeper. Putting everything on one screen overwhelms people ("overstimulation").
- Example: a search screen that starts clean and shows results only once you type, instead of a wall of folders, guides and sets.
- In Proof: each screen leads with one main thing. Extra detail sits one tap away (sheets, "See all", segments), not stacked on the first screen.

## How to check a new screen
1. Could this live inside an existing tab? Then don't add a tab.
2. Can someone tell what every icon does without guessing?
3. What's the one thing this screen is for? Is everything else either secondary or one tap away?

## Video 2: premium apps handle outages calmly

The lesson: never show "Oops, something went wrong." When the server has trouble, a premium app tells people
exactly what is going on, and keeps them calm and working.

1. **Say what is happening and whose problem it is.** "Our servers are having issues. It's on our side, not yours."
2. **Reassure first.** "Your data is safe: everything is saved on this phone first." "Your changes sync by themselves."
3. **Show what still works** (green ticks) and **what is temporarily limited** (amber), so nobody has to find out by tapping.
4. **Retry automatically, with a visible countdown** ("Rechecking in 12s") plus a "Check now" button, so people never keep refreshing.

### How Proof applies it

- `src/api.js` tracks server health: a failed request or a 5xx marks the server as having trouble, any good answer clears it.
- `NetBanner` (`src/kit.jsx`) shows a calm strip ("Proof is having trouble · Your work is safe · Details", or "You're offline")
  on every screen, onboarding included. Tapping it opens the status sheet described above.
- While there is trouble it rechecks every 15 s by itself. When things recover it says "Back online. Syncing your changes."
  and closes the sheet.
- The lists are honest: they name only the features that actually work offline (daily actions, goals and roadmap, lessons,
  streak and progress, the built-in mentor guidance).
