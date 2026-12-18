// Opening-screen quotes: psychology, perception, identity, behaviour and growth.
// Lines credited to "Proof" are our own. Credited quotes are only ones with a reliable source.
export const QUOTES = [
  ['You don’t believe what you see. You see what you believe.', 'Proof'],
  ['We become what we think about most of the time.', 'Earl Nightingale'],
  ['What you’re doing right now is either moving you towards your goals or away from them.', 'Proof'],
  ['Your thoughts shape your actions. Your actions quietly shape your future.', 'Proof'],
  ['The way you see yourself decides what you believe is possible.', 'Proof'],
  ['Your mind can be your greatest advantage or your most convincing limitation.', 'Proof'],
  ['The eye sees only what the mind is prepared to comprehend.', 'Robertson Davies'],
  ['The first principle is that you must not fool yourself, and you are the easiest person to fool.', 'Richard Feynman'],
  ['Nothing in life is as important as you think it is, while you are thinking about it.', 'Daniel Kahneman'],
  ['We suffer more often in imagination than in reality.', 'Seneca'],
  ['People are disturbed not by things, but by the views they take of them.', 'Epictetus'],
  ['He who has a why to live can bear almost any how.', 'Friedrich Nietzsche'],
  ['Every action you take is a vote for the type of person you wish to become.', 'James Clear'],
  ['You do not rise to the level of your goals. You fall to the level of your systems.', 'James Clear'],
  ['The curious paradox is that when I accept myself just as I am, then I can change.', 'Carl Rogers'],
  ['How we spend our days is, of course, how we spend our lives.', 'Annie Dillard'],
  ['Attention is the beginning of devotion.', 'Mary Oliver'],
  ['It is not that we have a short time to live, but that we waste a lot of it.', 'Seneca'],
  ['We are what we repeatedly do. Excellence, then, is not an act, but a habit.', 'Will Durant'],
  ['Your brain finds whatever you’ve decided to look for. Decide carefully.', 'Proof'],
  ['Most people don’t lack discipline. They lack a reason louder than comfort.', 'Proof'],
  ['You judge yourself by your intentions. Everyone else judges you by what you do.', 'Proof'],
  ['Busy feels like progress. That is exactly what makes it dangerous.', 'Proof'],
  ['Identity isn’t something you find. It’s evidence you collect, one day at a time.', 'Proof'],
  ['Feeling ready is rarely a sign that you are. It’s usually a sign that you waited.', 'Proof'],
  ['A thought repeated often enough starts to feel like a fact.', 'Proof'],
  ['Motivation follows action far more often than it leads it.', 'Proof'],
  ['What you tolerate slowly becomes what you expect.', 'Proof'],
  ['You overestimate what a day can change and underestimate what a year can.', 'Proof'],
  ['A habit is never just the problem. It’s a solution to a problem you haven’t named yet.', 'Proof'],
  ['People rarely resist change. They resist losing who they think they are.', 'Proof'],
  ['Your attention is the vote. Your calendar is the count.', 'Proof'],
  ['Confidence isn’t believing you’ll win. It’s trusting yourself to handle it if you don’t.', 'Proof'],
  ['Your surroundings make more of your decisions than your willpower ever will.', 'Proof'],
  ['Nobody is watching you as closely as you think. That’s not lonely. That’s freedom.', 'Proof'],
  ['Certainty feels exactly like knowledge. That’s why it’s so rarely questioned.', 'Proof'],
  ['The story you tell about your past is quietly writing your future.', 'Proof'],
  ['You don’t need more information. You need fewer ways out.', 'Proof'],
  ['Discomfort isn’t always a warning. Sometimes it’s proof you’re somewhere new.', 'Proof'],
  ['The person you’ll be in five years is being built from today’s small decisions.', 'Proof'],
  ['Most regret isn’t about what went wrong. It’s about what never started.', 'Proof'],
  ['You can’t change a pattern you refuse to look at.', 'Proof'],
  ['Comfort is a very persuasive liar. It always says “later”.', 'Proof'],
  ['What you call “just how I am” is often just what you’ve practised.', 'Proof'],
  ['Your excuses and your ambitions can’t both win. Each day, you choose which one gets fed.', 'Proof'],
  ['The mind defends what it already believes. Growth starts when you let it lose an argument.', 'Proof']
];

// A shuffled deck kept between launches, so the opening never repeats until every quote has been seen.
const KEY = 'proof.quotes';
export function nextQuotes(n = 3) {
  let st; try { st = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const fresh = () => { const o = QUOTES.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { o, i: 0 }; };
  if (!st || !Array.isArray(st.o) || st.o.length !== QUOTES.length) st = fresh();
  const out = [];
  for (let k = 0; k < n; k++) { if (st.i >= st.o.length) st = fresh(); out.push(QUOTES[st.o[st.i++]]); }
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
  return out;
}
