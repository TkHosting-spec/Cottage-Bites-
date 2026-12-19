// Daily drill: 5 quick questions matched to the user's interest. Built-in set works offline;
// online, the server can write a fresh set around the user's own goal (see api.drill).
// Each item: [id, question, options, correct index, why]
const B = {
  money: [
    ['m1', 'You earn $2,000 a month and save $200. What’s your savings rate?', ['10%', '20%', '5%', '2%'], 0, '$200 ÷ $2,000 = 10%. Most people never work this number out. Now you know yours.'],
    ['m2', 'A credit card charges 24% a year. Roughly what is that per month?', ['2%', '24%', '0.5%', '12%'], 0, '24% ÷ 12 months ≈ 2% a month, charged on whatever you don’t pay off.'],
    ['m3', 'Rule of 72: money growing at 8% a year doubles in about…', ['9 years', '72 years', '4 years', '18 years'], 0, '72 ÷ 8 = 9. The rule works for debt too: at 24%, debt doubles in about 3 years.'],
    ['m4', 'What’s a sensible emergency fund?', ['3–6 months of essential costs', 'One week of pay', 'Your credit card limit', 'Nothing until you’re rich'], 0, 'A buffer of 3–6 months of essentials stops one bad month from becoming debt.'],
    ['m5', '“Pay yourself first” means…', ['Move savings out the day you’re paid', 'Treat yourself before bills', 'Save what’s left at month end', 'Pay off every debt first'], 0, 'What’s left at month end is usually nothing. Saving first makes it automatic.'],
    ['m6', 'Inflation is 5% and your savings pay 2%. In real terms your money…', ['Loses about 3% a year', 'Grows 2% a year', 'Grows 7% a year', 'Stays the same'], 0, 'Prices rise faster than your balance, so it buys about 3% less each year.'],
    ['m7', 'Which of these can put money in your pocket every month?', ['A digital product that sells', 'A new phone on contract', 'A car on finance', 'Designer clothes'], 0, 'An asset pays you. The others take money out every month.'],
    ['m8', 'You sell a $17 guide. The platform takes 5% + $0.30. You keep…', ['$15.85', '$17.00', '$16.15', '$16.70'], 0, '5% of $17 is $0.85, plus $0.30 = $1.15 in fees. $17 − $1.15 = $15.85.'],
    ['m9', '1,000 people visit your page and 2% buy a $20 product. Revenue?', ['$400', '$200', '$2,000', '$40'], 0, '2% of 1,000 = 20 buyers × $20 = $400.'],
    ['m10', 'You want $1,000 a month from a $25 product. How many sales a month?', ['40', '25', '100', '400'], 0, '$1,000 ÷ $25 = 40. About 1–2 sales a day. A clear target beats a vague dream.'],
    ['m11', 'A $9.99 subscription you forgot about costs you a year…', ['About $120', 'About $60', 'About $10', 'About $100'], 0, '$9.99 × 12 = $119.88. Check your bank app for ones you don’t use.'],
    ['m12', '$100 grows 10% a year for 2 years. You end with…', ['$121', '$120', '$110', '$200'], 0, 'Year 1: $110. Year 2: 10% of $110 is $11, so $121. That extra $1 is compounding.'],
    ['m13', 'Someone offers “guaranteed 30% a month”. It is most likely…', ['A scam', 'A normal return', 'A bank account', 'Low risk'], 0, '30% a month turns $100 into about $2,300 in a year. Guaranteed returns like that don’t exist.'],
    ['m14', 'You sell $500 of products. Costs were $180. Your profit is…', ['$320', '$500', '$680', '$180'], 0, 'Revenue minus costs: $500 − $180 = $320. Revenue isn’t what you keep.'],
    ['m15', 'Why spread money across several investments?', ['So one loss can’t sink you', 'It guarantees profit', 'It avoids all tax', 'It doubles returns'], 0, 'Diversifying limits the damage of any single bad bet. It doesn’t guarantee profit.']
  ],
  business: [
    ['b1', 'Fastest way to test if people want your product?', ['Ask them to pay or pre-order', 'Build the full product first', 'Design the logo', 'Register a company'], 0, 'Compliments are free. A payment is real proof of demand.'],
    ['b2', 'You spend $300 on ads and get 15 customers. Cost per customer?', ['$20', '$15', '$45', '$300'], 0, '$300 ÷ 15 = $20. That’s your customer acquisition cost (CAC).'],
    ['b3', 'You sell for $40 and it costs you $10 to make. Profit margin?', ['75%', '25%', '30%', '400%'], 0, 'Profit $30 ÷ price $40 = 75%. Digital products often have margins like this.'],
    ['b4', 'A customer pays $10 a month and stays 6 months. Their lifetime value?', ['$60', '$10', '$16', '$600'], 0, '$10 × 6 = $60. You can afford to spend less than that to win them.'],
    ['b5', 'It costs $30 to win a customer who brings in $20 in total. You are…', ['Losing $10 per customer', 'Making $10 per customer', 'Breaking even', 'Doing great'], 0, 'More customers just means bigger losses. Fix the price, the offer or the ad cost first.'],
    ['b6', 'Your offer’s headline should lead with…', ['The result the customer wants', 'A list of features', 'Your life story', 'How long you’ve been in business'], 0, 'People buy outcomes. Features are how you get them there.'],
    ['b7', 'You send 100 DMs, get 5 replies and 1 sale. Your reply rate is…', ['5%', '1%', '20%', '50%'], 0, '5 ÷ 100 = 5%. Track it and you’ll know how many DMs a sale really takes.'],
    ['b8', 'Same sales, but you raise the price from $10 to $12. Revenue goes up…', ['20%', '2%', '12%', '10%'], 0, '$2 more on $10 is 20% more revenue for the same work.'],
    ['b9', 'Why pick a niche like “fitness for busy dads” over just “fitness”?', ['It’s easier to reach and talk to them', 'It’s a bigger market', 'It needs no marketing', 'It avoids competition forever'], 0, 'A specific person is easier to find, understand and sell to.'],
    ['b10', '100 subscribers, 10% leave each month, nobody new joins. After one month?', ['90', '100', '110', '10'], 0, '10% of 100 leave. That’s churn: keeping customers matters as much as finding them.'],
    ['b11', 'An upsell is…', ['A related, higher-value offer to a buyer', 'A discount for new visitors', 'A refund policy', 'A cold email'], 0, 'Someone who just bought trusts you most. That’s the best moment to offer more.'],
    ['b12', 'Fixed costs are $500 a month and you make $25 per sale. Break-even?', ['20 sales', '25 sales', '500 sales', '5 sales'], 0, '$500 ÷ $25 = 20. Every sale after that is profit.'],
    ['b13', 'A business can be profitable on paper and still run out of…', ['Cash', 'Customers', 'Ideas', 'Products'], 0, 'If money comes in later than bills go out, you can go broke while “profitable”.'],
    ['b14', 'MVP stands for…', ['Minimum viable product', 'Most valuable player', 'Maximum value price', 'Marketing value plan'], 0, 'The smallest version that delivers the core result, so you learn from real buyers fast.'],
    ['b15', 'Why do testimonials help sales?', ['People trust other buyers', 'They lower your costs', 'They replace a product', 'They’re required by law'], 0, 'Social proof: seeing someone like them get a result makes the claim believable.']
  ],
  fitness: [
    ['f1', 'Progressive overload means…', ['Slowly increasing the demand on your muscles', 'Training until you collapse', 'Changing workouts every day', 'Lifting the max every session'], 0, 'Add a little weight, reps or sets over time. Small steps, steady growth.'],
    ['f2', 'When do muscles actually grow?', ['During recovery after training', 'During the workout', 'Only while stretching', 'Only when sore'], 0, 'Training is the signal. Sleep, food and rest are where the building happens.'],
    ['f3', 'A common protein target for people who train?', ['About 1.6 g per kg of body weight a day', '0.2 g per kg', '5 g per kg', 'No protein needed'], 0, 'Around 1.6 g/kg a day is a well-supported target for building muscle.'],
    ['f4', 'How much sleep do most adults need?', ['7–9 hours', '4–5 hours', '10–12 hours', '6 hours is the max'], 0, 'Less sleep means worse recovery, appetite control and focus.'],
    ['f5', 'Eating 500 kcal below your needs every day loses roughly…', ['0.5 kg a week', '5 kg a week', '0.05 kg a week', '2 kg a day'], 0, '500 × 7 = 3,500 kcal a week, about 0.5 kg of body fat.'],
    ['f6', 'Which is a compound exercise?', ['Squat', 'Bicep curl', 'Calf raise', 'Wrist curl'], 0, 'Compound moves work several joints and muscles at once. More results per minute.'],
    ['f7', '“Zone 2” cardio feels like…', ['An easy pace where you can still talk', 'An all-out sprint', 'Holding your breath', 'Lifting heavy weights'], 0, 'Easy, steady cardio builds your aerobic base without wrecking recovery.'],
    ['f8', 'Training 3 times a week for a year adds up to…', ['156 sessions', '52 sessions', '365 sessions', '36 sessions'], 0, '3 × 52 = 156. Consistency beats any single heroic workout.'],
    ['f9', 'DOMS stands for…', ['Delayed onset muscle soreness', 'Daily output of muscle strength', 'Dynamic one-minute stretch', 'Double overload method'], 0, 'Soreness 1–2 days later is normal. It isn’t a measure of a good workout.'],
    ['f10', 'What’s the main point of a warm-up?', ['Prepare muscles and joints for work', 'Burn most of the calories', 'Make you tired first', 'Replace stretching after'], 0, 'A few minutes raising body temperature lowers injury risk and improves performance.'],
    ['f11', 'Pale yellow urine usually means you’re…', ['Well hydrated', 'Dehydrated', 'Over-trained', 'Low on protein'], 0, 'Dark yellow is a sign to drink more water.'],
    ['f12', 'You missed a workout. The best next move?', ['Do the next one as planned', 'Double the next session', 'Restart the plan next month', 'Skip the rest of the week'], 0, 'One miss is nothing. Two in a row starts a new habit. Get back on schedule.']
  ],
  skill: [
    ['s1', 'Spaced repetition means…', ['Reviewing at growing intervals', 'Cramming the night before', 'Reading it once very slowly', 'Highlighting everything'], 0, 'Review just as you’re about to forget. It locks things in with less total time.'],
    ['s2', 'Deliberate practice is…', ['Focused work on weak spots, with feedback', 'Repeating what you’re good at', 'Watching experts', 'Practising when you feel like it'], 0, 'Comfortable practice feels good. Uncomfortable practice makes you better.'],
    ['s3', 'Active recall means…', ['Testing yourself without looking', 'Re-reading your notes', 'Listening at double speed', 'Copying notes neatly'], 0, 'Pulling an answer out of memory is what strengthens it.'],
    ['s4', '20 minutes a day for a year adds up to about…', ['120 hours', '20 hours', '365 hours', '7 hours'], 0, '20 × 365 = 7,300 minutes ≈ 122 hours. Enough to get good at most skills.'],
    ['s5', 'The Feynman technique: explain it…', ['Simply, as if teaching a beginner', 'With as much jargon as possible', 'Only in writing', 'After memorising word for word'], 0, 'Where your simple explanation breaks down is exactly what to study next.'],
    ['s6', 'Interleaving means…', ['Mixing different problem types in practice', 'Doing one type until perfect', 'Studying two hours straight', 'Taking long breaks'], 0, 'Mixing feels harder but teaches you to recognise which method fits which problem.'],
    ['s7', 'A classic Pomodoro is…', ['25 minutes focus, 5 minutes break', '5 minutes focus, 25 minutes break', '2 hours focus, no break', '60 minutes focus, 1 minute break'], 0, 'Short sprints keep focus high and make starting easier.'],
    ['s8', 'Switching between tasks every few minutes…', ['Slows you down and adds mistakes', 'Makes you faster', 'Has no effect', 'Improves memory'], 0, 'Each switch costs time to refocus. Batch similar work together.'],
    ['s9', 'You’ve hit a plateau. Most useful move?', ['Change how you practise', 'Quit and try something new', 'Practise the same way, longer', 'Wait for motivation'], 0, 'Plateaus are normal. A new drill, harder level or feedback usually breaks them.'],
    ['s10', 'Best way to remember a book you read?', ['Write a summary in your own words', 'Read it again straight away', 'Highlight half of it', 'Just finish it fast'], 0, 'Putting ideas in your own words forces you to understand them.']
  ],
  creative: [
    ['c1', 'Why do the first 2–3 seconds of a short video matter most?', ['Viewers decide then whether to keep watching', 'The algorithm only counts them', 'That’s where captions go', 'They don’t matter much'], 0, 'If the start doesn’t grab them, the rest is never seen.'],
    ['c2', 'Which opening is the stronger hook?', ['“You’re losing $100 a month and don’t know it”', '“Hi guys, welcome back”', '“So today I want to talk about…”', '“Don’t forget to subscribe”'], 0, 'Name a problem the viewer has, right away, in their language.'],
    ['c3', 'A 30-second video is watched for 15 seconds on average. Retention is…', ['50%', '15%', '30%', '200%'], 0, '15 ÷ 30 = 50%. Find the second people drop off and fix that moment.'],
    ['c4', '200 likes and comments on 10,000 views is an engagement rate of…', ['2%', '20%', '0.2%', '50%'], 0, '200 ÷ 10,000 = 2%.'],
    ['c5', 'CTA stands for…', ['Call to action', 'Content to audience', 'Click-through analysis', 'Creative test approach'], 0, 'Tell people the one thing to do next. One clear ask works better than three.'],
    ['c6', 'Repurposing content means…', ['Turning one piece into several formats', 'Deleting old posts', 'Copying other creators', 'Posting the same thing daily'], 0, 'One long video can become clips, a carousel, a thread and an email.'],
    ['c7', 'Posting once a day for 90 days gives you…', ['90 chances to learn what works', '9 posts', 'Guaranteed virality', 'A banned account'], 0, 'Volume plus review is how creators find what their audience wants.'],
    ['c8', 'Batch creating means…', ['Making several pieces in one session', 'Posting several times an hour', 'Working in a team', 'Buying content'], 0, 'Fewer setups, more output. Film five on Sunday, post all week.'],
    ['c9', 'Titles and thumbnails mainly change your…', ['Click-through rate', 'Video length', 'Upload speed', 'Subscriber count directly'], 0, 'Same video, better title and thumbnail: more people choose to watch.'],
    ['c10', 'Using a popular song in a paid ad without a licence…', ['Isn’t allowed and can get the ad removed', 'Is fine if you credit the artist', 'Is fine under 30 seconds', 'Helps the ad rank'], 0, 'Ads need licensed music. Use royalty-free or the platform’s commercial library.']
  ],
  other: [
    ['o1', 'Habit stacking means…', ['Attaching a new habit to one you already do', 'Starting ten habits at once', 'Doing habits only on weekends', 'Tracking habits in a spreadsheet'], 0, '“After I make coffee, I’ll read one page.” The old habit becomes the trigger.'],
    ['o2', 'Which plan is most likely to happen?', ['“I’ll train at 7am in the garage”', '“I’ll train more”', '“I’ll try to be fit”', '“I’ll start when I feel ready”'], 0, 'A set time and place (an implementation intention) roughly doubles follow-through.'],
    ['o3', 'The two-minute rule says…', ['Start with a version that takes two minutes', 'Never work more than two minutes', 'Wait two minutes before deciding', 'Only do tasks under two minutes'], 0, 'Starting is the hard part. Make the first step too small to refuse.'],
    ['o4', 'Getting 1% better every day for a year makes you about…', ['37 times better', '3.65 times better', '1% better', '365 times better'], 0, '1.01 to the power of 365 ≈ 37.8. Tiny gains compound.'],
    ['o5', 'The sunk cost fallacy is…', ['Continuing because of what you’ve already spent', 'Saving money you can’t touch', 'Paying for things you don’t use', 'Investing in sinking stocks'], 0, 'What’s spent is gone. Decide on what happens next, not on what you’ve lost.'],
    ['o6', 'Parkinson’s law says work…', ['Expands to fill the time you give it', 'Gets done faster with more people', 'Is always late', 'Takes twice as long as planned'], 0, 'Give tasks a tight deadline and they shrink.'],
    ['o7', 'Easiest way to stop scrolling while you work?', ['Put the phone in another room', 'Rely on willpower', 'Turn the brightness down', 'Check it only when bored'], 0, 'Change the environment and you don’t have to fight yourself.'],
    ['o8', 'Opportunity cost is…', ['The value of the best option you gave up', 'The price on the tag', 'A hidden fee', 'The cost of a missed deadline'], 0, 'Two hours of scrolling costs two hours you could have spent building.'],
    ['o9', 'In the urgent/important matrix, what do you do first?', ['Urgent and important', 'Urgent, not important', 'Neither', 'Important, not urgent'], 0, 'Then protect time for important-but-not-urgent work: that’s where progress lives.'],
    ['o10', 'You broke a streak. Best response?', ['Never miss twice', 'Start over next month', 'Give up the habit', 'Do double tomorrow'], 0, 'Missing once is human. Missing twice is the start of a new pattern.']
  ]
};
const MIX = { money: ['money', 'business', 'other'], business: ['business', 'money', 'other'], fitness: ['fitness', 'other', 'skill'], skill: ['skill', 'other', 'creative'], creative: ['creative', 'business', 'other'], other: ['other', 'skill', 'money'] };

export const TRACK = { money: 'Money', business: 'Business', fitness: 'Fitness', skill: 'Skills', creative: 'Content', other: 'Habits' };

// Simple seeded shuffle so a given day always produces the same set.
function rng(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- learning path: 5 chapters × 4 lessons per track. Difficulty climbs with each lesson.
export const CURRICULUM = {
  money: [['Money basics', ['Where your money goes', 'Saving first', 'Emergency funds', 'Debt and interest']],
    ['Earning online', ['Picking what to sell', 'Digital products', 'Pricing your first offer', 'Fees and what you keep']],
    ['Selling', ['Traffic and conversion', 'Writing an offer', 'Your first 10 customers', 'Repeat buyers']],
    ['Growing income', ['Profit and margins', 'Reinvesting', 'Automating sales', 'More than one income stream']],
    ['Long-term wealth', ['Compounding', 'Inflation', 'Spreading risk', 'Spotting scams']]],
  business: [['Foundations', ['Problems worth solving', 'Who your customer is', 'Testing demand', 'Your first offer']],
    ['The numbers', ['Revenue vs profit', 'Margins', 'Break-even', 'Cash flow']],
    ['Getting customers', ['Outreach', 'Content that sells', 'Paid ads basics', 'Conversion']],
    ['Keeping customers', ['Lifetime value', 'Churn', 'Upsells', 'Reviews and referrals']],
    ['Scaling', ['Systems', 'Hiring help', 'Pricing power', 'Deciding with incomplete information']]],
  fitness: [['The basics', ['How muscles grow', 'Warming up', 'Form first', 'Rest days']],
    ['Fuel', ['Calories', 'Protein', 'Hydration', 'Meal timing myths']],
    ['Training', ['Progressive overload', 'Compound lifts', 'Cardio zones', 'Planning a week']],
    ['Recovery', ['Sleep', 'Soreness', 'Deloads', 'Avoiding injury']],
    ['The long game', ['Plateaus', 'Losing fat, keeping muscle', 'Tracking progress', 'Training for life']]],
  skill: [['How learning works', ['Memory', 'Active recall', 'Spaced repetition', 'Focus']],
    ['Practice', ['Deliberate practice', 'Feedback', 'Interleaving', 'Breaking plateaus']],
    ['Time', ['Planning sessions', 'Deep work', 'Beating distraction', 'Batching']],
    ['Mastery', ['Teaching to learn', 'Projects over theory', 'Learning from experts', 'Measuring progress']],
    ['Leverage', ['Learning a new field fast', 'Building a skill stack', 'Turning skills into income', 'Staying sharp']]],
  creative: [['The basics', ['Hooks', 'Storytelling', 'Finding your niche', 'Posting consistently']],
    ['Craft', ['Scripts', 'Editing pace', 'Titles and thumbnails', 'Captions and sound']],
    ['Growth', ['Retention', 'Reading analytics', 'Repurposing', 'Collaborations']],
    ['Audience', ['Community', 'Trust', 'Email lists', 'Calls to action']],
    ['Earning', ['Offers for your audience', 'Sponsorship basics', 'Digital products', 'Licensing and rights']]],
  other: [['Habits', ['How habits form', 'Habit stacking', 'The two-minute rule', 'Designing your environment']],
    ['Focus', ['Phone distractions', 'Deep work', 'One thing at a time', 'Managing energy']],
    ['Decisions', ['Opportunity cost', 'Sunk costs', 'Defaults', 'Deciding once']],
    ['Consistency', ['Streaks', 'Never miss twice', 'Planning for bad days', 'Tracking']],
    ['Identity', ['Who you’re becoming', 'Long-term thinking', 'Delayed gratification', 'Reviewing your year']]]
};
export const PER_LESSON = 12, PASS = 0.7;
export const lessonKey = (cat, ch, l) => `${cat}:${ch}-${l}`;
export const parseKey = k => { const m = /^(\w+):(\d)-(\d)$/.exec(k || ''); return m && CURRICULUM[m[1]] ? { cat: m[1], ch: +m[2], l: +m[3] } : null; };
// Every lesson has 3 sections (the first two lessons of a chapter) or 4 (the last two), each a set of 12 questions.
const SEC_NAMES = { 3: ['Warm-up', 'Apply it', 'Challenge'], 4: ['Warm-up', 'Build', 'Apply it', 'Challenge'] };
export const sectionCount = l => (l >= 2 ? 4 : 3);
export const sectionName = (l, j) => SEC_NAMES[sectionCount(l)][j];
// sections done for a lesson record; a lesson passed before sections existed counts as all done
export const sectionsDone = (rec, l) => { const n = sectionCount(l), x = rec || {}; return Array.from({ length: n }, (_, j) => !!(x.passed || (x.parts || [])[j])); };
export const nextSection = (rec, l) => { const d = sectionsDone(rec, l), j = d.indexOf(false); return j < 0 ? 0 : j; };
export const levelOf = (ch, l) => ch * 4 + l + 1; // 1..20
export const lessonTitle = k => { const p = parseKey(k); return p ? CURRICULUM[p.cat][p.ch][1][p.l] : ''; };
// First lesson not yet passed, in order. Everything after it is locked.
export function nextLesson(cat, done) {
  for (let ch = 0; ch < 5; ch++) for (let l = 0; l < 4; l++) if (!(done[lessonKey(cat, ch, l)] || {}).passed) return { ch, l };
  return null;
}

// Review set: 12 questions from the built-in set (your track first), for when the whole path is finished. Needs a connection like any lesson.
export function offlineSet(cat, day, seen = [], n = PER_LESSON) {
  const r = rng(day + cat + seen.length), [main, ...side] = MIX[cat] || MIX.other, has = new Set(seen);
  const order = pool => { const fresh = pool.filter(q => !has.has(q[0])), old = pool.filter(q => has.has(q[0])); return [...shuffle(fresh, r), ...shuffle(old, r)]; };
  const qs = [...order(B[main]).slice(0, n - 3), ...order([...B[side[0]], ...B[side[1]]])].slice(0, n);
  return shuffle(qs, r).map(([id, q, opts, a, why]) => { const o = shuffle(opts.map((_, i) => i), r); return { id, q, opts: o.map(i => opts[i]), a: o.indexOf(a), why }; });
}
