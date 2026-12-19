// Mentors. Archetypes are original characters. "Learn from" mentors teach a public figure's publicly
// known approach in our own voice: they never claim to be that person, and use no photo or likeness.
export const CATS = ['Business', 'Money', 'Creative', 'Sport', 'Mindset'];

export const ARCHETYPES = [
  { id: 'founder', name: 'The Founder', tag: 'Starting and scaling a business', style: 'Blunt, numbers first, allergic to excuses.', cats: ['Business', 'Money'], orb: '' },
  { id: 'closer', name: 'The Closer', tag: 'Sales and confidence', style: 'Warm, direct, makes you ask for the sale.', cats: ['Business'], orb: 'b' },
  { id: 'athlete', name: 'The Athlete', tag: 'Discipline, training and recovery', style: 'Calm, demanding, thinks in reps and seasons.', cats: ['Sport', 'Mindset'], orb: 'd' },
  { id: 'creator', name: 'The Creator', tag: 'Content and audience', style: 'Playful, fast, obsessed with shipping and testing.', cats: ['Creative', 'Business'], orb: 'c' },
  { id: 'investor', name: 'The Investor', tag: 'Long-term money', style: 'Patient, plain-spoken, thinks in decades.', cats: ['Money'], orb: 'e' },
  { id: 'coach', name: 'The Coach', tag: 'Habits and mindset', style: 'Kind but honest, small steps, no drama.', cats: ['Mindset'], orb: 'f' }
];

// What each person is publicly known for. Short, factual, no quotes.
export const FIGURES = [
  { id: 'f-hormozi', name: 'Alex Hormozi', cats: ['Business'], known: 'Offers, pricing and scaling small businesses' },
  { id: 'f-buffett', name: 'Warren Buffett', cats: ['Money'], known: 'Value investing and patience' },
  { id: 'f-munger', name: 'Charlie Munger', cats: ['Money', 'Mindset'], known: 'Mental models and avoiding stupid mistakes' },
  { id: 'f-gadzhi', name: 'Iman Gadzhi', cats: ['Business'], known: 'Agencies and online education businesses' },
  { id: 'f-musk', name: 'Elon Musk', cats: ['Business'], known: 'First-principles thinking and very ambitious goals' },
  { id: 'f-jobs', name: 'Steve Jobs', cats: ['Business', 'Creative'], known: 'Product focus, taste and saying no' },
  { id: 'f-bezos', name: 'Jeff Bezos', cats: ['Business'], known: 'Customer obsession and long-term thinking' },
  { id: 'f-blakely', name: 'Sara Blakely', cats: ['Business'], known: 'Bootstrapping a product from a small idea' },
  { id: 'f-mrbeast', name: 'MrBeast', cats: ['Creative', 'Business'], known: 'Testing, packaging and growing on YouTube' },
  { id: 'f-dalio', name: 'Ray Dalio', cats: ['Money', 'Mindset'], known: 'Principles, radical honesty and learning from pain' },
  { id: 'f-naval', name: 'Naval Ravikant', cats: ['Money', 'Mindset'], known: 'Leverage, specific knowledge and calm wealth' },
  { id: 'f-oprah', name: 'Oprah Winfrey', cats: ['Business', 'Mindset'], known: 'Building a media business on trust' },
  { id: 'f-drake', name: 'Drake', cats: ['Creative'], known: 'Consistent output and building a music career' },
  { id: 'f-taylor', name: 'Taylor Swift', cats: ['Creative', 'Business'], known: 'Songwriting discipline and owning your work' },
  { id: 'f-rihanna', name: 'Rihanna', cats: ['Creative', 'Business'], known: 'Turning a music career into a beauty business' },
  { id: 'f-jordan', name: 'Michael Jordan', cats: ['Sport', 'Mindset'], known: 'Competitiveness and practice habits' },
  { id: 'f-kobe', name: 'Kobe Bryant', cats: ['Sport', 'Mindset'], known: 'Work ethic and the "Mamba mentality"' },
  { id: 'f-serena', name: 'Serena Williams', cats: ['Sport', 'Mindset'], known: 'Resilience and long careers at the top' },
  { id: 'f-ronaldo', name: 'Cristiano Ronaldo', cats: ['Sport'], known: 'Training, recovery and self-discipline' },
  { id: 'f-sapp', name: 'Shelby Sapp', cats: ['Business', 'Mindset'], known: 'Her public approach to business and building a personal brand' },
  { id: 'f-hart', name: 'Kevin Hart', cats: ['Creative', 'Business', 'Mindset'], known: 'Work ethic, betting on yourself and building a brand' },
  { id: 'f-garyvee', name: 'Gary Vaynerchuk', cats: ['Business', 'Creative'], known: 'Attention, content volume and patience' },
  { id: 'f-goggins', name: 'David Goggins', cats: ['Sport', 'Mindset'], known: 'Mental toughness and doing hard things on purpose' },
  { id: 'f-robbins', name: 'Mel Robbins', cats: ['Mindset'], known: 'Acting before you feel ready' },
  { id: 'f-kiyosaki', name: 'Robert Kiyosaki', cats: ['Money'], known: 'Assets, cash flow and financial education' },
  { id: 'f-arnold', name: 'Arnold Schwarzenegger', cats: ['Sport', 'Business'], known: 'Clear goals across three careers' }
];

export const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const hue = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 4;
export const tileClass = id => ['t0', 't1', 't2', 't3'][hue(id)];

export function mentorById(id, custom) {
  return ARCHETYPES.find(m => m.id === id) || FIGURES.find(m => m.id === id) || (custom && custom.id === id ? custom : null) || ARCHETYPES[0];
}
// cartoon portraits supplied by the brand (public/mentors/<id>.webp); others show initials
export const PICS = new Set(['f-ronaldo', 'f-buffett', 'f-musk', 'f-hormozi', 'f-gadzhi', 'f-sapp']);
export const picOf = m => m && PICS.has(m.id) ? `/mentors/${m.id}.webp` : null;
export const isFigure = m => !!m && (m.id.startsWith('f-') || m.id.startsWith('c-'));
export const slugOf = n => n.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
export const customFigure = name => ({ id: 'c-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40), name: name.trim().slice(0, 60), cats: [], known: 'Their publicly known approach', custom: true });
export const LABEL = name => `Learn from mode: based on ${name}’s public interviews, books and talks. Not ${name}, and not affiliated with or endorsed by them.`;

// Which mentor fits a goal category
export const RECOMMEND = { money: 'founder', business: 'founder', fitness: 'athlete', skill: 'coach', creative: 'creator', other: 'coach' };
