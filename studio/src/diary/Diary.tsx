/**
 * YOUR BANK APP IS A DIARY (client, 9 Dec 2026: "a real video including the voiceover… not generic… be human").
 * Reel style (src/reel/kit.tsx): the profile banner's sky edge to edge, nothing at the edges, heavy grotesk headline +
 * italic serif line saying what the voice says, one physical metaphor per beat, centred: the phone that turns into a diary.
 * Beats (paced voice, audio/diary/voice.wav): phone home → bank app opens → "I'll wait" hourglass → scroll back a month →
 * the phone flips into a diary → Tue 9:47pm (clock, takeaway bag, battery) → Thu £11.99 (forgotten app, the charge that
 * keeps coming) → Sat three coffees (bows: "treating yourself", then the row again) → excuse bubbles pop, the receipt prints
 * what you actually did → one cup, then two (I buy it too), the price tag → 365 days fill, £4 rolls to £1,460 → a boarding
 * pass, then a safety net catching the bills → don't delete the app (the jiggle stops) → a new diary page: £5 into savings,
 * every morning, the excuse bubble pops before it finishes → same phone, same app, savings rows → the diary closes → crown.
 * Old posts' crown end card. No people. House palette.
 */
import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BannerSky, BlurDefs, C, CrownOutro, MONO, Mark, Rise, Roll, SANS, SERIF, Words, back, clamp, hash, inOut, lerp, p, range, useReelFonts, win} from '../reel/kit';

/* phrase times in the paced voice (silence-detected) */
export const T = {
  open: 0.47, goOn: 1.62, wait: 2.38, scroll: 2.97, notStmt: 5.15, diary: 7.14,
  tue: 8.23, time947: 8.94, takeaway: 10.56, tired: 11.44,
  thu: 12.42, price: 13.42, forgot: 14.77,
  sat: 16.21, coffees: 17.13, treating: 18.93, again: 20.47,
  howISee: 21.33, tell: 22.86, bank: 24.42,
  judging: 26.31, too: 28.35, costs: 29.43,
  four: 31.41, year: 32.77,
  notCoffee: 35.2, holiday: 36.96, net: 38.73,
  dontDelete: 40.72, edit: 42.44,
  addLine: 43.61, five: 46.68, morning: 47.97, before: 48.69,
  samePhone: 51.0, sameApp: 51.89, different: 52.86,
  final: 54.16, reading: 55.43,
  brand: 56.9, total: 60.0,
};
export const DIARY_SECONDS = T.total;
const INK = '#0B0E14';
const PAPER = '#E9EEF6';

/* ---------------------------------------------------------------- headline: bold line + italic serif line */
type Seg = {s: string; at: number; mark?: number};
type HeadDef = {at: number; end: number; a: Seg[]; b?: Seg[]};
const fit = (txt: string, base: number, em: number) => Math.min(base, 940 / Math.max(1, txt.length * em));
const HEADS: HeadDef[] = [
  {at: 0.3, end: 2.9, a: [{s: 'Open your banking app.', at: 0.3}], b: [{s: 'Go on.', at: 1.55}, {s: "I'll wait.", at: 2.3}]},
  {at: 2.9, end: 5.05, a: [{s: 'Now scroll back', at: 2.95}], b: [{s: 'through last month.', at: 3.4}]},
  {at: 5.05, end: 8.1, a: [{s: "That's not a statement.", at: 5.1}], b: [{s: "That's a", at: 7.0}, {s: 'diary.', at: 7.15, mark: 7.4}]},
  {at: 8.1, end: 12.3, a: [{s: 'Tuesday, 9:47pm.', at: 8.15}], b: [{s: 'Takeaway.', at: 10.45}, {s: 'You were tired.', at: 11.35}]},
  {at: 12.3, end: 16.1, a: [{s: 'Thursday. £11.99', at: 12.35}], b: [{s: 'for an app you forgot you had.', at: 14.65}]},
  {at: 16.1, end: 21.2, a: [{s: 'Saturday. Three coffees.', at: 16.15}], b: [{s: '“Treating yourself.”', at: 18.85}, {s: 'Again.', at: 20.4, mark: 20.6}]},
  {at: 21.2, end: 22.75, a: [{s: "Here's how I see it.", at: 21.25}]},
  {at: 22.75, end: 24.3, a: [{s: 'You can tell yourself', at: 22.8}], b: [{s: 'anything.', at: 23.3}]},
  {at: 24.3, end: 26.2, a: [{s: 'Your bank only writes down', at: 24.35}], b: [{s: 'what you', at: 25.0}, {s: 'actually did.', at: 25.3, mark: 25.55}]},
  {at: 26.2, end: 29.3, a: [{s: "I'm not judging.", at: 26.25}], b: [{s: 'I buy the coffee too.', at: 28.25}]},
  {at: 29.3, end: 31.05, a: [{s: 'I just know', at: 29.35}], b: [{s: 'what it costs.', at: 29.8}]},
  {at: 31.05, end: 35.1, a: [{s: '£4 a day', at: 31.3}], b: [{s: 'is', at: 32.65}, {s: '£1,460 a year.', at: 33.0, mark: 34.2}]},
  {at: 35.1, end: 38.6, a: [{s: "That's not coffee money.", at: 35.15}], b: [{s: "That's a holiday.", at: 36.85}]},
  {at: 38.6, end: 40.6, a: [{s: 'Or the start', at: 38.65}], b: [{s: 'of a safety net.', at: 39.15}]},
  {at: 40.6, end: 43.5, a: [{s: "So don't delete the app.", at: 40.65}], b: [{s: 'Edit the', at: 42.35}, {s: 'diary.', at: 42.6, mark: 42.85}]},
  {at: 43.5, end: 46.55, a: [{s: 'Add one line', at: 43.55}], b: [{s: "you'd be proud to read.", at: 44.4}]},
  {at: 46.55, end: 48.6, a: [{s: '£5 into savings,', at: 46.6}], b: [{s: 'every morning,', at: 47.9}]},
  {at: 48.6, end: 50.75, a: [{s: 'before you can talk', at: 48.65}], b: [{s: 'yourself out of it.', at: 49.4}]},
  {at: 50.75, end: 54.05, a: [{s: 'Same phone.', at: 50.85}, {s: 'Same app.', at: 51.8}], b: [{s: 'Different', at: 52.75}, {s: 'story.', at: 53.0, mark: 53.2}]},
  {at: 54.05, end: 56.75, a: [{s: 'Make next month', at: 54.1}], b: [{s: 'worth', at: 55.15}, {s: 'reading.', at: 55.4, mark: 55.6}]},
];
const Head: React.FC<{t: number; h: HeadDef}> = ({t, h}) => {
  const o = win(t, h.at - 0.05, h.end, 0.3, 0.28);
  if (o <= 0.001) return null;
  const aTxt = h.a.map((x) => x.s).join(' '), bTxt = (h.b || []).map((x) => x.s).join(' ');
  const fa = fit(aTxt, 88, 0.5), fb = fit(bTxt, 104, 0.43);
  return (
    <div style={{position: 'absolute', top: 236, left: 0, width: 1080, textAlign: 'center', opacity: o, filter: o < 1 ? `blur(${(1 - o) * 12}px)` : undefined}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: fa, letterSpacing: '-0.045em', color: '#fff', lineHeight: 1.06}}>
        {h.a.map((g, i) => <React.Fragment key={i}><Words t={t} at={g.at} text={g.s} />{i < h.a.length - 1 ? ' ' : ''}</React.Fragment>)}
      </div>
      {h.b && (
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: fb, color: C.glow, lineHeight: 1.14, marginTop: 6}}>
          {h.b.map((g, i) => <React.Fragment key={i}>{g.mark !== undefined ? <Rise t={t} at={g.at}><Mark t={t} at={g.mark}>{g.s}</Mark></Rise> : <Words t={t} at={g.at} text={g.s} />}{i < h.b!.length - 1 ? ' ' : ''}</React.Fragment>)}
        </div>
      )}
    </div>
  );
};

/* ---------------------------------------------------------------- objects */
const Glyph: React.FC<{k: string; s?: number; c?: string; w?: number}> = ({k, s = 30, c = C.glow, w = 2.2}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {k === 'bag' && <><path d="M5 8h14l-1.2 12H6.2z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>}
    {k === 'app' && <><rect x={4} y={4} width={16} height={16} rx={4} /><path d="M10 9l5 3-5 3z" /></>}
    {k === 'cup' && <><path d="M6 7h12l-1.4 13H7.4z" /><path d="M5 7h14M8 4h8" /></>}
    {k === 'car' && <><path d="M4 15l1.5-5h13L20 15v3H4z" /><circle cx={8} cy={18} r={1.6} /><circle cx={16} cy={18} r={1.6} /></>}
    {k === 'cart' && <><path d="M4 5h2l2 10h9l2-7H7" /><circle cx={9} cy={19} r={1.3} /><circle cx={16} cy={19} r={1.3} /></>}
    {k === 'phone' && <><rect x={7} y={3} width={10} height={18} rx={2.5} /><path d="M11 18h2" /></>}
    {k === 'save' && <><path d="M5 11a7 6 0 0 1 13-2l2-1v4l-1.5 1A7 6 0 0 1 15 17v2h-2v-1.5h-3V19H8v-2.2A6.5 6 0 0 1 5 11z" /><circle cx={15.5} cy={10.5} r={0.6} /></>}
    {k === 'bolt' && <><path d="M13 3L6 13h5l-1 8 7-10h-5z" /></>}
  </svg>
);

/** the phone: dark glass, a slim bezel, the island; children fill the 508 x 1058 screen */
const Phone: React.FC<{children?: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{position: 'absolute', left: 270, top: 640, width: 540, height: 1090, borderRadius: 82, background: 'linear-gradient(155deg, #232B3B, #0B0E14 55%)', boxShadow: '0 60px 140px rgba(0,0,0,.8), inset 0 0 0 2px #2A3448, 0 0 100px rgba(57,125,255,.18)', ...style}}>
    <div style={{position: 'absolute', inset: 16, borderRadius: 66, background: C.navy, overflow: 'hidden'}}>
      {children}
      <div style={{position: 'absolute', top: 18, left: 194, width: 120, height: 34, borderRadius: 17, background: '#000'}} />
    </div>
  </div>
);
const StatusBar: React.FC = () => (
  <div style={{position: 'absolute', top: 22, left: 44, right: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 24, color: '#fff'}}>
    <span>23:12</span>
    <span style={{display: 'flex', gap: 8, alignItems: 'center'}}>
      {[0, 1, 2, 3].map((i) => <span key={i} style={{width: 5, height: 7 + i * 4, borderRadius: 2, background: '#fff', display: 'inline-block'}} />)}
      <span style={{width: 38, height: 18, borderRadius: 5, border: '2px solid #fff', marginLeft: 8, position: 'relative', display: 'inline-block'}}><span style={{position: 'absolute', left: 2, top: 2, bottom: 2, width: 12, borderRadius: 2, background: '#fff'}} /></span>
    </span>
  </div>
);
/** home screen: a calm grid of app tiles, the bank app in Electric Blue */
const BANK = {x: 152, y: 430}; // bank tile top-left inside the screen
const Home: React.FC<{t: number; press?: number; jiggle?: number; badge?: number}> = ({t, press = 0, jiggle = 0, badge = 0}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(120% 70% at 50% 30%, #1A2236, ${C.navy} 70%)`}}>
    <StatusBar />
    {range(20).map((i) => {
      const c = i % 4, r = Math.floor(i / 4), x = 40 + c * 112, y = 130 + r * 150;
      const isBank = x === BANK.x && y === BANK.y;
      const jg = jiggle * Math.sin(t * 26 + i) * 2.6;
      if (isBank) {
        const s = 1 - 0.12 * press;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 92, height: 92, transform: `rotate(${jg}deg) scale(${s})`}}>
            <div style={{width: 92, height: 92, borderRadius: 24, background: `linear-gradient(150deg, #5B95FF, ${C.b3} 60%, #2A63D9)`, boxShadow: '0 0 36px rgba(57,125,255,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#fff'}}>£</div>
            {badge > 0.001 && <div style={{position: 'absolute', left: -12, top: -12, width: 34, height: 34, borderRadius: 17, background: C.line, transform: `scale(${badge})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{width: 16, height: 4, borderRadius: 2, background: INK}} /></div>}
          </div>
        );
      }
      return (
        <div key={i} style={{position: 'absolute', left: x, top: y, width: 92, height: 92, borderRadius: 24, background: C.deep, border: `1.5px solid ${C.dim}`, transform: `rotate(${jg}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.9}}>
          <div style={{width: 34 + (i * 7) % 14, height: 6, borderRadius: 3, background: C.grey, boxShadow: `0 ${10 + (i % 3) * 3}px 0 ${C.dim}`}} />
        </div>
      );
    })}
    <div style={{position: 'absolute', left: 24, right: 24, bottom: 24, height: 128, borderRadius: 44, background: 'rgba(42,52,72,.45)'}}>
      {range(4).map((i) => <div key={i} style={{position: 'absolute', left: 30 + i * 112, top: 18, width: 92, height: 92, borderRadius: 24, background: C.deep, border: `1.5px solid ${C.dim}`, transform: `rotate(${jiggle * Math.sin(t * 26 + i * 3) * 2.6}deg)`}} />)}
    </div>
  </div>
);
type Row = {g: string; name: string; sub: string; amt: string; blue?: boolean};
const ROWS_DEC: Row[] = [{g: 'cart', name: 'Groceries', sub: 'Mon 8 Dec', amt: '−£23.15'}, {g: 'phone', name: 'Phone bill', sub: 'Fri 5 Dec', amt: '−£18.00'}, {g: 'cup', name: 'Coffee', sub: 'Tue 2 Dec', amt: '−£3.90'}];
const ROWS_NOV: Row[] = [
  {g: 'bag', name: 'Takeaway', sub: 'Tue · 21:47', amt: '−£18.40'}, {g: 'app', name: 'App subscription', sub: 'Thu · monthly', amt: '−£11.99'},
  {g: 'cup', name: 'Coffee', sub: 'Sat · 09:12', amt: '−£4.10'}, {g: 'cup', name: 'Coffee', sub: 'Sat · 13:40', amt: '−£4.10'}, {g: 'cup', name: 'Coffee', sub: 'Sat · 16:05', amt: '−£4.10'},
  {g: 'car', name: 'Taxi', sub: 'Sat · 23:58', amt: '−£12.60'}, {g: 'bag', name: 'Takeaway', sub: 'Sun · 20:30', amt: '−£16.90'},
];
const RowView: React.FC<{r: Row; hi?: number}> = ({r, hi = 0}) => (
  <div style={{position: 'relative', height: 104, display: 'flex', alignItems: 'center', gap: 20, padding: '0 30px'}}>
    {hi > 0.01 && <div style={{position: 'absolute', left: 14, right: 14, top: 8, bottom: 8, borderRadius: 22, background: `rgba(57,125,255,${0.16 * hi})`, border: `1.5px solid rgba(57,125,255,${0.55 * hi})`}} />}
    <div style={{position: 'relative', width: 60, height: 60, borderRadius: 30, background: r.blue ? C.b3 : C.deep, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}><Glyph k={r.g} s={30} c={r.blue ? '#fff' : C.glow} /></div>
    <div style={{position: 'relative', flex: 1}}>
      <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, color: '#fff', letterSpacing: '-0.01em'}}>{r.name}</div>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, color: C.grey, marginTop: 2}}>{r.sub}</div>
    </div>
    <div style={{position: 'relative', fontFamily: SANS, fontWeight: 700, fontSize: 28, color: r.blue ? C.glow : '#fff', fontVariantNumeric: 'tabular-nums'}}>{r.amt}</div>
  </div>
);
const Section: React.FC<{s: string}> = ({s}) => <div style={{height: 62, padding: '22px 30px 0', fontFamily: MONO, fontWeight: 500, fontSize: 19, letterSpacing: '0.2em', color: C.grey}}>{s}</div>;
/** the bank app: account header, balance card, the list (scrolls with vertical motion blur) */
const BankApp: React.FC<{scroll: number; blur: number; hi?: number; balance?: React.ReactNode; label?: string; rows?: React.ReactNode}> = ({scroll, blur, hi = 0, balance, label = 'Balance', rows}) => (
  <div style={{position: 'absolute', inset: 0, background: C.navy}}>
    <StatusBar />
    <div style={{position: 'absolute', top: 86, left: 30, right: 30, display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 52, height: 52, borderRadius: 26, background: C.b3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#fff'}}>£</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#fff', letterSpacing: '-0.02em'}}>Current account</div>
    </div>
    <div style={{position: 'absolute', top: 166, left: 28, right: 28, height: 168, borderRadius: 32, background: `linear-gradient(140deg, ${C.deep}, #10151F)`, border: `1.5px solid ${C.dim}`, padding: '26px 30px', boxSizing: 'border-box'}}>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 22, color: C.grey}}>{label}</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 66, color: '#fff', letterSpacing: '-0.03em', marginTop: 4}}>{balance ?? '£212.40'}</div>
    </div>
    <div style={{position: 'absolute', top: 352, left: 0, right: 0, bottom: 0, overflow: 'hidden'}}>
      <div style={{transform: `translateY(${-scroll}px)`, filter: blur > 0.5 ? `url(#vb${Math.min(3, Math.ceil(blur))})` : undefined}}>
        {rows ?? <>
          <Section s="DECEMBER" />
          {ROWS_DEC.map((r, i) => <RowView key={'d' + i} r={r} />)}
          <Section s="NOVEMBER" />
          {ROWS_NOV.map((r, i) => <RowView key={'n' + i} r={r} hi={i < 5 ? hi : 0} />)}
        </>}
      </div>
    </div>
  </div>
);

/* diary: a navy hardback, open on one cream ruled page */
const BOOK = {x: 150, y: 650, w: 780, h: 1040};
const Ruled: React.FC = () => (
  <svg width={736} height={1004} style={{position: 'absolute', left: 0, top: 0}}>
    {range(13).map((i) => <line key={i} x1={40} x2={706} y1={200 + i * 62} y2={200 + i * 62} stroke={C.line} strokeWidth={2} />)}
    <line x1={96} x2={96} y1={30} y2={974} stroke={C.b3} strokeOpacity={0.5} strokeWidth={2.5} />
  </svg>
);
const PageHead: React.FC<{day: string; month?: string}> = ({day, month = 'NOVEMBER'}) => (
  <div style={{position: 'absolute', top: 70, left: 120, right: 44, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.22em', color: C.grey}}><span style={{color: INK}}>{day}</span><span>{month}</span></div>
);
/** a handwritten line that writes itself left to right */
const Hand: React.FC<{t: number; at: number; dur?: number; top: number; left?: number; size?: number; color?: string; children: React.ReactNode}> = ({t, at, dur = 0.7, top, left = 120, size = 56, color = INK, children}) => {
  const k = p(t, at, at + dur, Easing.bezier(0.4, 0, 0.4, 1));
  return <div style={{position: 'absolute', top, left, fontFamily: SERIF, fontStyle: 'italic', fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', clipPath: `inset(-20% ${(1 - k) * 100}% -20% -2%)`}}>{children}</div>;
};
const Book: React.FC<{children?: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{position: 'absolute', left: BOOK.x, top: BOOK.y, width: BOOK.w, height: BOOK.h, borderRadius: 30, background: `linear-gradient(150deg, #222B3E, ${C.deep} 50%, #121826)`, boxShadow: '0 60px 140px rgba(0,0,0,.75), inset 0 0 0 2px #2F3A52, 0 0 100px rgba(57,125,255,.16)', ...style}}>
    <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 30, borderRadius: '30px 0 0 30px', background: '#0F141F'}} />
    {/* the ribbon */}
    <div style={{position: 'absolute', left: 610, top: 0, width: 34, height: BOOK.h + 70, background: `linear-gradient(90deg, #2A63D9, ${C.b3}, #2A63D9)`, clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 94%, 0 100%)', boxShadow: '0 0 20px rgba(57,125,255,.4)'}} />
    <div style={{position: 'absolute', left: 26, top: 18, right: 18, bottom: 18, perspective: 2400}}>{children}</div>
  </div>
);
const Page: React.FC<{children?: React.ReactNode; turn?: number}> = ({children, turn = 0}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: 14, background: PAPER, overflow: 'hidden', transformOrigin: 'left center', transform: turn ? `rotateY(${-180 * turn}deg)` : undefined, backfaceVisibility: 'hidden', boxShadow: 'inset 18px 0 30px rgba(11,14,20,.12)'}}>
    <Ruled />
    {children}
    {turn > 0 && <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, rgba(11,14,20,${0.35 * Math.sin(turn * Math.PI)}), rgba(11,14,20,0))`}} />}
  </div>
);

/* illustrations (flat, house palette) */
const Clock: React.FC<{k: number; size?: number}> = ({k, size = 340}) => {
  const am = k * (720 + 282), ah = k * (293.5);
  return (
    <svg width={size} height={size} viewBox="-180 -180 360 360">
      <circle r={172} fill={INK} /><circle r={172} fill="none" stroke={C.b3} strokeWidth={7} />
      {range(12).map((i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(a) * 150} y1={-Math.cos(a) * 150} x2={Math.sin(a) * (i % 3 ? 136 : 124)} y2={-Math.cos(a) * (i % 3 ? 136 : 124)} stroke={C.line} strokeWidth={i % 3 ? 5 : 8} strokeLinecap="round" />; })}
      <line x1={0} y1={0} x2={Math.sin((ah * Math.PI) / 180) * 78} y2={-Math.cos((ah * Math.PI) / 180) * 78} stroke={PAPER} strokeWidth={14} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin((am * Math.PI) / 180) * 124} y2={-Math.cos((am * Math.PI) / 180) * 124} stroke={PAPER} strokeWidth={9} strokeLinecap="round" />
      <circle r={12} fill={C.b3} />
    </svg>
  );
};
const Bag: React.FC<{t: number; size?: number}> = ({t, size = 330}) => (
  <svg width={size} height={size * 1.12} viewBox="-170 -220 340 380">
    {range(3).map((i) => <path key={i} d={`M${-50 + i * 50},-150 q 16,-26 0,-52 q -16,-26 0,-52`} fill="none" stroke={C.grey} strokeWidth={7} strokeLinecap="round" opacity={0.35 + 0.35 * Math.sin(t * 3 + i * 2)} transform={`translate(0 ${-((t * 30 + i * 14) % 20)})`} />)}
    <path d="M-60,-110 C-60,-170 60,-170 60,-110" fill="none" stroke={C.grey} strokeWidth={12} />
    <path d="M-130,-110 L130,-110 L150,150 L-150,150 Z" fill={INK} />
    <path d="M-130,-110 L130,-110 L133,-70 L-133,-70 Z" fill="#1C2333" />
    <circle cx={0} cy={-40} r={30} fill={C.b3} /><path d="M-12,-40 h24" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const Battery: React.FC<{lvl: number; size?: number}> = ({lvl, size = 330}) => (
  <svg width={size} height={size * 0.55} viewBox="-170 -95 340 185">
    <rect x={-150} y={-70} width={286} height={140} rx={28} fill="none" stroke={INK} strokeWidth={11} />
    <rect x={140} y={-28} width={20} height={56} rx={7} fill={INK} />
    <rect x={-133} y={-53} width={Math.max(10, 252 * lvl)} height={106} rx={14} fill={lvl > 0.3 ? C.b3 : C.grey} />
  </svg>
);
const Cup: React.FC<{t: number; bow?: number; size?: number; steam?: boolean; dark?: boolean}> = ({t, bow = 0, size = 200, steam = true, dark = true}) => (
  <svg width={size} height={size * 1.6} viewBox="-100 -190 200 320">
    {steam && range(2).map((i) => <path key={i} d={`M${-16 + i * 32},-142 q 12,-18 0,-36 q -12,-18 0,-36`} fill="none" stroke={C.grey} strokeWidth={6} strokeLinecap="round" opacity={0.25 + 0.3 * Math.sin(t * 3 + i * 2.5)} />)}
    <rect x={-88} y={-128} width={176} height={20} rx={9} fill={dark ? INK : C.line} />
    <path d="M-76,-128 L76,-128 L70,-142 L-70,-142 Z" fill={dark ? INK : C.line} />
    <path d="M-78,-108 L78,-108 L60,126 L-60,126 Z" fill={dark ? '#1C2333' : PAPER} />
    <path d="M-72,-30 L72,-30 L66,50 L-66,50 Z" fill={C.b3} />
    {bow > 0.001 && (
      <g transform={`translate(0 10) scale(${bow})`}>
        <path d="M0,0 C-40,-46 -78,-8 -46,14 C-30,24 -10,10 0,0 Z" fill={PAPER} /><path d="M0,0 C40,-46 78,-8 46,14 C30,24 10,10 0,0 Z" fill={PAPER} />
        <path d="M-4,4 L-26,44 L-12,40 L-6,54 Z M4,4 L26,44 L12,40 L6,54 Z" fill={PAPER} /><circle r={11} fill={C.line} />
      </g>
    )}
  </svg>
);
const Bubble: React.FC<{text: string; tail?: 'l' | 'r'; size?: number}> = ({text, tail = 'l', size = 50}) => (
  <div style={{position: 'relative', display: 'inline-block', padding: '24px 40px 28px', borderRadius: 44, background: PAPER, boxShadow: '0 24px 60px rgba(0,0,0,.55)', fontFamily: SERIF, fontStyle: 'italic', fontSize: size, color: INK, whiteSpace: 'nowrap'}}>
    {text}
    <div style={{position: 'absolute', bottom: -18, [tail === 'l' ? 'left' : 'right']: 54, width: 40, height: 40, background: PAPER, transform: 'rotate(45deg)', borderRadius: 6}} />
  </div>
);

/* ---------------------------------------------------------------- the frame */
export const Diary: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  useReelFonts();

  /* one continuous, gently gliding camera */
  const cam = {x: Math.sin(t * 0.31) * 14 + Math.sin(t * 0.11) * 10, y: Math.cos(t * 0.23) * 12};
  const zoom = 1 + 0.03 * Math.sin(t * 0.17 + 0.4);
  const outro = p(t, T.brand - 0.35, T.brand + 0.3, inOut);

  /* ---- A: the phone (0 → 7.1) */
  const aOn = p(t, 0.0, 0.55) * (1 - p(t, T.diary - 0.3, T.diary - 0.05, inOut));
  const aFlip = p(t, T.diary - 0.3, T.diary - 0.05, inOut);
  const press = Math.sin(clamp((t - 0.95) / 0.2) * Math.PI);
  const ripple = clamp((t - 0.98) / 0.45);
  const appZ = p(t, 1.12, 1.5);
  const loadO = p(t, 1.4, 1.6) * (1 - p(t, 2.85, 3.05));
  const glass = p(t, T.wait - 0.05, T.wait + 0.35, Easing.bezier(0.34, 1.3, 0.64, 1));
  const listO = p(t, 2.85, 3.15);
  const sc = (tt: number) => 372 * p(tt, T.scroll + 0.1, T.scroll + 1.6, Easing.bezier(0.5, 0, 0.15, 1));
  const scroll = sc(t), sblur = Math.abs(sc(t + 1 / fps) - scroll) * fps / 400;
  const hiRows = p(t, T.notStmt + 0.3, T.notStmt + 0.8);

  /* ---- B: the diary, Tue / Thu / Sat (7.1 → 21.3) */
  const bOn = p(t, T.diary - 0.05, T.diary + 0.3) * (1 - p(t, T.howISee - 0.2, T.howISee + 0.25, inOut));
  const bFlip = 1 - p(t, T.diary - 0.05, T.diary + 0.3);
  const turn1 = p(t, T.thu - 0.35, T.thu + 0.2, inOut), turn2 = p(t, T.sat - 0.35, T.sat + 0.2, inOut);

  /* ---- C: excuses vs the receipt (21.1 → 26.4) */
  const cOn = win(t, T.howISee - 0.1, T.judging + 0.15, 0.4, 0.35);
  const pop = (i: number) => p(t, T.bank - 0.25 + i * 0.08, T.bank + 0.1 + i * 0.08);
  const rec = p(t, T.bank + 0.05, T.bank + 1.6, Easing.bezier(0.3, 0, 0.3, 1));

  /* ---- D: one cup, then two, then the price tag (26.2 → 31.2) */
  const dOn = win(t, T.judging - 0.1, T.four - 0.05, 0.45, 0.35);
  const cup2 = p(t, T.too - 0.15, T.too + 0.35, Easing.bezier(0.34, 1.25, 0.64, 1));
  const clink = Math.sin(clamp((t - T.too - 0.3) / 0.35) * Math.PI);
  const tag = p(t, T.costs - 0.05, T.costs + 0.5, Easing.bezier(0.34, 1.3, 0.64, 1));
  const swing = Math.sin((t - T.costs) * 5) * 14 * Math.exp(-Math.max(0, t - T.costs) * 1.4) * tag;

  /* ---- E: £4 a day, 365 days (31.0 → 35.3) */
  const eOn = win(t, T.four - 0.15, T.notCoffee + 0.15, 0.45, 0.35);
  const fill = p(t, T.year - 0.05, T.year + 2.1, Easing.bezier(0.45, 0, 0.55, 1));
  const days = Math.round(365 * fill);
  const total = 4 * days, totalDv = fill > 0 && fill < 1 ? 1.2 : 0;

  /* ---- F: not coffee money → a holiday → a safety net (35.1 → 40.8) */
  const fOn = win(t, T.notCoffee - 0.1, T.dontDelete + 0.05, 0.4, 0.35);
  const strike = p(t, T.notCoffee + 0.55, T.notCoffee + 0.9, inOut);
  const pass = p(t, T.holiday - 0.15, T.holiday + 0.4, Easing.bezier(0.34, 1.2, 0.64, 1)) * (1 - p(t, T.net - 0.2, T.net + 0.15, inOut));
  const plane = p(t, T.holiday + 0.3, T.holiday + 1.5, inOut);
  const netO = p(t, T.net - 0.05, T.net + 0.35);
  const drops = [T.net + 0.45, T.net + 0.75, T.net + 1.05];
  const sag = drops.reduce((s, d, i) => { const u = t - d - 0.35; return s + (u > 0 ? 28 + 26 * Math.exp(-u * 3.2) * Math.cos(u * 13) : 0) * (i === 0 ? 1 : 0.8); }, 0);

  /* ---- G: don't delete the app (40.6 → 42.5) */
  const gOn = win(t, T.dontDelete - 0.1, T.edit + 0.05, 0.4, 0.01);
  const gFlip = p(t, T.edit - 0.25, T.edit + 0.02, inOut);
  const jig = p(t, T.dontDelete + 0.05, T.dontDelete + 0.3) * (1 - p(t, T.dontDelete + 1.05, T.dontDelete + 1.3));
  const badge = p(t, T.dontDelete + 0.1, T.dontDelete + 0.35, Easing.bezier(0.34, 1.6, 0.64, 1)) * (1 - p(t, T.dontDelete + 0.95, T.dontDelete + 1.15, inOut));

  /* ---- H: the new page (42.4 → 50.9) */
  const hOn = p(t, T.edit, T.edit + 0.3) * (1 - p(t, T.samePhone - 0.3, T.samePhone - 0.05, inOut));
  const hFlipIn = 1 - p(t, T.edit, T.edit + 0.3), hFlipOut = p(t, T.samePhone - 0.3, T.samePhone - 0.05, inOut);
  const coinTimes = [T.five + 0.15, ...range(5).map((i) => T.morning + 0.1 + i * 0.16), T.before + 0.95];
  const coinsIn = coinTimes.filter((c) => t > c + 0.38).length;
  const jarLvl = coinsIn / coinTimes.length;
  const excuse = p(t, T.before - 0.05, T.before + 0.3, back);
  const excusePop = p(t, T.before + 1.3, T.before + 1.5);
  const typedEx = 'Maybe tomorr—'.slice(0, Math.floor(clamp((t - T.before - 0.1) / 1.1) * 13));

  /* ---- I: same phone, same app, different story (50.8 → 54.2) */
  const iOn = p(t, T.samePhone - 0.05, T.samePhone + 0.25) * (1 - p(t, T.final - 0.3, T.final - 0.05, inOut));
  const iFlipIn = 1 - p(t, T.samePhone - 0.05, T.samePhone + 0.25), iFlipOut = p(t, T.final - 0.3, T.final - 0.05, inOut);
  const iApp = p(t, T.sameApp + 0.05, T.sameApp + 0.4);
  const story = p(t, T.different - 0.1, T.different + 1.2, Easing.bezier(0.3, 0, 0.2, 1));
  const story2 = p(t + 1 / fps, T.different - 0.1, T.different + 1.2, Easing.bezier(0.3, 0, 0.2, 1));

  /* ---- J: the diary closes (54.1 → 56.9) */
  const jOn = p(t, T.final - 0.05, T.final + 0.25) * (1 - outro);
  const jFlip = 1 - p(t, T.final - 0.05, T.final + 0.25);
  const strap = p(t, T.reading - 0.1, T.reading + 0.25, Easing.bezier(0.34, 1.4, 0.64, 1));

  const glowA = 0.55 * (1 - outro) + 0.75 * p(t, T.brand, T.brand + 1);
  const glowY = lerp(1180, 870, outro);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <BlurDefs />
      <BannerSky t={t} cam={cam} glow={{x: 540, y: glowY, r: 620, a: glowA}} />

      <AbsoluteFill style={{transform: `translate(${cam.x}px, ${cam.y}px) scale(${zoom})`, opacity: 1 - outro}}>
        {/* ========== A: the phone */}
        {aOn > 0.001 && (
          <AbsoluteFill style={{perspective: 2200}}>
            <Phone style={{opacity: clamp(aOn * 1.2), transform: `translateY(${(1 - p(t, 0, 0.6)) * 260}px) rotateY(${aFlip * 90}deg)`, filter: p(t, 0, 0.6) < 1 ? `blur(${(1 - p(t, 0, 0.6)) * 14}px)` : undefined}}>
              <Home t={t} press={press} />
              {ripple > 0 && ripple < 1 && <div style={{position: 'absolute', left: BANK.x + 46 - 120 * ripple, top: BANK.y + 46 - 120 * ripple, width: 240 * ripple, height: 240 * ripple, borderRadius: '50%', border: `3px solid rgba(141,181,255,${1 - ripple})`}} />}
              {appZ > 0.001 && (
                <div style={{position: 'absolute', inset: 0, transformOrigin: `${BANK.x + 46}px ${BANK.y + 46}px`, transform: `scale(${0.18 + 0.82 * appZ})`, opacity: clamp(appZ * 2), borderRadius: 66 * (1 - appZ) + 10, overflow: 'hidden'}}>
                  <BankApp scroll={scroll} blur={sblur} hi={hiRows} />
                  <div style={{position: 'absolute', inset: 0, opacity: 1 - listO, background: C.navy, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                    <div style={{opacity: loadO, transform: `rotate(${glass * 180}deg)`}}>
                      <svg width={150} height={190} viewBox="-75 -95 150 190">
                        <path d="M-56,-82 H56 M-56,82 H56" stroke={C.line} strokeWidth={10} strokeLinecap="round" />
                        <path d="M-44,-78 C-44,-20 -8,-14 -8,0 C-8,14 -44,20 -44,78 H44 C44,20 8,14 8,0 C8,-14 44,-20 44,-78 Z" fill="none" stroke={C.line} strokeWidth={7} strokeLinejoin="round" />
                        <path d={glass < 0.5 ? 'M-30,-60 H30 C26,-30 6,-18 0,-6 C-6,-18 -26,-30 -30,-60 Z' : 'M-30,60 H30 C26,30 6,18 0,6 C-6,18 -26,30 -30,60 Z'} fill={C.b3} transform={glass < 0.5 ? undefined : 'rotate(180)'} />
                      </svg>
                    </div>
                    <div style={{display: 'flex', gap: 14, marginTop: 40, opacity: loadO}}>{range(3).map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: C.glow, opacity: 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 7 - i))}} />)}</div>
                  </div>
                </div>
              )}
            </Phone>
          </AbsoluteFill>
        )}

        {/* ========== B: the diary — Tuesday, Thursday, Saturday */}
        {bOn > 0.001 && (
          <AbsoluteFill style={{perspective: 2200}}>
            <Book style={{opacity: clamp(bOn * 1.3), transform: `rotateY(${-bFlip * 90}deg) translateY(${p(t, T.howISee - 0.2, T.howISee + 0.25, inOut) * 160}px)`}}>
              {/* Saturday (under everything) */}
              {turn2 > 0 && (
                <Page>
                  <PageHead day="SATURDAY" />
                  <Hand t={t} at={T.coffees - 0.05} top={152} size={58}>Coffee. Coffee. Coffee.</Hand>
                  <Hand t={t} at={T.treating + 0.1} top={214} size={58} color={C.b3}>Treating myself. Again.</Hand>
                  {range(6).map((i) => {
                    const row = i < 3 ? 0 : 1, j = i % 3;
                    const at = row === 0 ? T.coffees + j * 0.42 : T.again + j * 0.1;
                    const k = p(t, at - 0.1, at + 0.35, Easing.bezier(0.34, 1.3, 0.64, 1));
                    const bow = p(t, T.treating + 0.05 + j * 0.12, T.treating + 0.4 + j * 0.12, Easing.bezier(0.34, 1.6, 0.64, 1));
                    const x = 100 + j * 190 + row * 30, y = row === 0 ? 330 : 640;
                    return <div key={i} style={{position: 'absolute', left: x, top: y, opacity: clamp(k * 2), transform: `translateX(${(1 - k) * 420}px) rotate(${(1 - k) * 18}deg) scale(${row ? 0.86 : 1})`, transformOrigin: 'bottom center'}}><Cup t={t + i} bow={row === 0 ? bow : bow * p(t, T.again, T.again + 0.3)} size={180} /></div>;
                  })}
                </Page>
              )}
              {/* Thursday */}
              {turn1 > 0 && turn2 < 1 && (
                <Page turn={turn2}>
                  <PageHead day="THURSDAY" />
                  <Hand t={t} at={T.price - 0.05} top={152} size={58}>£11.99 — that app.</Hand>
                  <Hand t={t} at={T.forgot + 0.05} top={214} size={58} color={C.b3}>Forgot I even had it.</Hand>
                  {(() => {
                    const fade = p(t, T.forgot, T.forgot + 1.0, inOut);
                    return (
                      <div style={{position: 'absolute', left: 76, top: 400, width: 290, height: 290, opacity: 1 - 0.62 * fade, filter: `grayscale(${fade}) blur(${fade * 1.5}px)`}}>
                        <div style={{width: 290, height: 290, borderRadius: 70, background: 'linear-gradient(150deg, #2A3448, #0B0E14)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 30px 60px rgba(11,14,20,.35)'}}>
                          <svg width={140} height={140} viewBox="0 0 24 24"><path d="M8 5.5l11 6.5-11 6.5z" fill={C.glow} /></svg>
                        </div>
                        <svg width={290} height={290} style={{position: 'absolute', left: 0, top: 0, opacity: fade}}>
                          {range(4).map((i) => <path key={i} d={`M290,0 L${290 - 150 + i * 10},${150 - i * 30}`} stroke={C.grey} strokeWidth={2} />)}
                          {range(3).map((i) => <path key={'a' + i} d={`M${290 - 40 - i * 34},0 Q${290 - 30 - i * 28},${30 + i * 28} 290,${40 + i * 34}`} fill="none" stroke={C.grey} strokeWidth={2} />)}
                        </svg>
                        {range(9).map((i) => <div key={'d' + i} style={{position: 'absolute', left: 30 + hash(i) * 230, top: 40 + ((hash(i + 9) * 230 + t * 18) % 230), width: 5, height: 5, borderRadius: 3, background: C.grey, opacity: fade * 0.7}} />)}
                      </div>
                    );
                  })()}
                  {['JUL', 'AUG', 'SEP', 'OCT', 'NOV'].map((m, i) => {
                    const k = p(t, T.price + 0.1 + i * 0.22, T.price + 0.45 + i * 0.22, Easing.bezier(0.34, 1.4, 0.64, 1));
                    return (
                      <div key={m} style={{position: 'absolute', left: 400, top: 392 + i * 86, width: 290, height: 70, borderRadius: 35, background: i === 4 ? C.b3 : INK, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', boxSizing: 'border-box', opacity: clamp(k * 2), transform: `translateX(${(1 - k) * 160}px)`}}>
                        <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: '0.18em', color: i === 4 ? '#fff' : C.grey}}>{m}</span>
                        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: '#fff'}}>−£11.99</span>
                      </div>
                    );
                  })}
                </Page>
              )}
              {/* Tuesday */}
              {turn1 < 1 && (
                <Page turn={turn1}>
                  <PageHead day="TUESDAY" />
                  <Hand t={t} at={T.takeaway - 0.1} top={152} size={58}>9:47pm — takeaway.</Hand>
                  <div style={{position: 'absolute', top: 226, right: 44, fontFamily: SANS, fontWeight: 800, fontSize: 42, color: INK, letterSpacing: '-0.02em', opacity: p(t, T.takeaway + 0.3, T.takeaway + 0.6), transform: `translateY(${(1 - p(t, T.takeaway + 0.3, T.takeaway + 0.7)) * 16}px)`}}>−£18.40</div>
                  <Hand t={t} at={T.tired} top={214} size={58} color={C.b3}>Was tired.</Hand>
                  {(() => {
                    const s1 = win(t, T.tue + 0.1, T.takeaway, 0.4, 0.3), s2 = win(t, T.takeaway - 0.15, T.tired, 0.4, 0.3), s3 = p(t, T.tired - 0.15, T.tired + 0.25);
                    const lvl = 1 - 0.92 * p(t, T.tired, T.tired + 0.9, inOut);
                    return (
                      <>
                        {s1 > 0.001 && <div style={{position: 'absolute', left: 198, top: 420, opacity: s1, transform: `scale(${0.85 + 0.15 * s1})`}}><Clock k={p(t, T.time947 - 0.2, T.time947 + 1.2, Easing.bezier(0.25, 0.8, 0.25, 1))} /></div>}
                        {s2 > 0.001 && <div style={{position: 'absolute', left: 203, top: 380, opacity: s2, transform: `translateY(${(1 - p(t, T.takeaway - 0.15, T.takeaway + 0.3, Easing.bezier(0.34, 1.4, 0.64, 1))) * -260}px)`}}><Bag t={t} /></div>}
                        {s3 > 0.001 && <div style={{position: 'absolute', left: 203, top: 500, opacity: s3, transform: `scale(${0.85 + 0.15 * s3})`}}><Battery lvl={lvl} /></div>}
                      </>
                    );
                  })()}
                </Page>
              )}
            </Book>
          </AbsoluteFill>
        )}

        {/* ========== C: the excuses float and pop; the receipt prints what you did */}
        {cOn > 0.001 && (
          <AbsoluteFill style={{opacity: cOn}}>
            {[{s: "I'll start next month.", x: 150, y: 760, tl: 'l' as const}, {s: 'I deserve it.', x: 470, y: 1000, tl: 'r' as const}, {s: "It's only four quid.", x: 190, y: 1240, tl: 'l' as const}].map((b, i) => {
              const k = p(t, T.tell - 0.15 + i * 0.32, T.tell + 0.3 + i * 0.32, Easing.bezier(0.34, 1.4, 0.64, 1));
              const pp = pop(i);
              if (k <= 0.001 || pp >= 0.999) return null;
              return (
                <div key={i} style={{position: 'absolute', left: b.x, top: b.y - (t - T.tell) * 26, opacity: clamp(k * 2) * (1 - pp), transform: `scale(${(0.6 + 0.4 * k) * (1 + pp * 0.35)})`, filter: pp > 0 ? `blur(${pp * 10}px)` : undefined}}>
                  <Bubble text={b.s} tail={b.tl} />
                </div>
              );
            })}
            {range(3).map((i) => { const pp = pop(i); return pp > 0 && pp < 1 ? <div key={'r' + i} style={{position: 'absolute', left: [380, 680, 420][i] - 160 * pp, top: [800, 1040, 1280][i] - 160 * pp, width: 320 * pp, height: 320 * pp, borderRadius: '50%', border: `3px solid rgba(141,181,255,${1 - pp})`}} /> : null; })}
            {rec > 0.001 && (
              <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: p(t, T.bank - 0.1, T.bank + 0.25)}}>
                <div style={{position: 'absolute', left: 300, top: 690 + 1040 * rec, width: 480, height: 40, borderRadius: '50%', background: 'rgba(0,0,0,.45)', filter: 'blur(14px)'}} />
                <div style={{position: 'absolute', left: 330, top: 700, width: 420, height: 1000 * rec, overflow: 'hidden'}}>
                  <div style={{position: 'absolute', left: 0, bottom: 0, width: 420, height: 1000, background: '#F4F7FB', clipPath: 'polygon(0 0, 100% 0, 100% 98%, 95% 100%, 90% 98%, 85% 100%, 80% 98%, 75% 100%, 70% 98%, 65% 100%, 60% 98%, 55% 100%, 50% 98%, 45% 100%, 40% 98%, 35% 100%, 30% 98%, 25% 100%, 20% 98%, 15% 100%, 10% 98%, 5% 100%, 0 98%)', padding: '50px 34px', boxSizing: 'border-box', fontFamily: MONO, fontWeight: 500, fontSize: 25, color: INK, lineHeight: 2.0}}>
                    <div style={{textAlign: 'center', fontWeight: 700, letterSpacing: '0.2em', fontSize: 24, marginBottom: 18}}>NOVEMBER</div>
                    {[['TUE', 'TAKEAWAY', '18.40'], ['THU', 'APP', '11.99'], ['SAT', 'COFFEE', '4.10'], ['SAT', 'COFFEE', '4.10'], ['SAT', 'COFFEE', '4.10'], ['SAT', 'TAXI', '12.60'], ['SUN', 'TAKEAWAY', '16.90']].map(([d, n, a], i) => (
                      <div key={i} style={{display: 'flex'}}><span style={{width: 76, color: C.grey}}>{d}</span><span style={{flex: 1}}>{n}</span><span>{a}</span></div>
                    ))}
                    <div style={{borderTop: `3px dashed ${C.line}`, marginTop: 16, paddingTop: 12, display: 'flex', fontWeight: 700}}><span style={{flex: 1}}>TOTAL</span><span style={{color: C.b3}}>£72.19</span></div>
                  </div>
                </div>
                <div style={{position: 'absolute', left: 270, top: 600, width: 540, height: 130, borderRadius: 36, background: `linear-gradient(160deg, #283149, ${C.deep} 60%)`, boxShadow: '0 30px 70px rgba(0,0,0,.6), inset 0 0 0 2px #2F3A52'}}>
                  <div style={{position: 'absolute', left: 50, right: 50, bottom: 22, height: 12, borderRadius: 6, background: '#05070B'}} />
                  <div style={{position: 'absolute', right: 44, top: 32, width: 16, height: 16, borderRadius: 8, background: C.b3, boxShadow: `0 0 16px ${C.b3}`, opacity: 0.5 + 0.5 * Math.sin(t * 9)}} />
                </div>
              </div>
            )}
          </AbsoluteFill>
        )}

        {/* ========== D: one cup, then two, and the price tag */}
        {dOn > 0.001 && (
          <AbsoluteFill style={{opacity: dOn, filter: dOn < 1 ? `blur(${(1 - dOn) * 12}px)` : undefined}}>
            <div style={{position: 'absolute', left: lerp(540 - 150, 540 - 300, cup2), top: 760, transform: `rotate(${clink * 7}deg)`, transformOrigin: 'bottom center', filter: 'drop-shadow(0 30px 50px rgba(0,0,0,.6))'}}><Cup t={t} size={300} dark={false} /></div>
            {cup2 > 0.001 && <div style={{position: 'absolute', left: lerp(1200, 540 + 10, cup2), top: 760, transform: `rotate(${-clink * 7}deg)`, transformOrigin: 'bottom center', filter: 'drop-shadow(0 30px 50px rgba(0,0,0,.6))'}}><Cup t={t + 2} size={300} dark={false} /></div>}
            {tag > 0.001 && (
              <div style={{position: 'absolute', left: 540 - 100, top: 560 + (1 - tag) * -300, width: 200, transformOrigin: '100px -70px', transform: `rotate(${swing}deg)`, opacity: clamp(tag * 2), filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.5))'}}>
                <div style={{position: 'absolute', left: 99, top: -70, width: 2, height: 116, background: C.line}} />
                <div style={{width: 200, height: 250, background: PAPER, borderRadius: 20, clipPath: 'polygon(50% 0, 100% 20%, 100% 100%, 0 100%, 0 20%)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 40, boxSizing: 'border-box'}}>
                  <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 92, color: INK, letterSpacing: '-0.04em', lineHeight: 1}}>£4</span>
                </div>
                <div style={{position: 'absolute', left: 88, top: 34, width: 24, height: 24, borderRadius: 12, background: C.bg}} />
              </div>
            )}
          </AbsoluteFill>
        )}

        {/* ========== E: £4 a day → £1,460 a year (365 cells fill) */}
        {eOn > 0.001 && (
          <AbsoluteFill style={{opacity: eOn, filter: eOn < 1 ? `blur(${(1 - eOn) * 12}px)` : undefined}}>
            <div style={{position: 'absolute', top: 640, width: 1080, display: 'flex', justifyContent: 'center'}}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 18, padding: '18px 46px', borderRadius: 999, background: fill > 0.98 ? C.b3 : C.deep, border: `1.5px solid ${fill > 0.98 ? C.b3 : C.dim}`, boxShadow: fill > 0.98 ? '0 0 60px rgba(57,125,255,.55)' : '0 20px 50px rgba(0,0,0,.6)'}}>
                <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 110, color: '#fff', letterSpacing: '-0.04em', minWidth: 400, textAlign: 'center'}}><Roll v={Math.max(4, total)} dv={totalDv} prefix="£" /></span>
              </div>
            </div>
            <div style={{position: 'absolute', top: 860, width: 1080, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: '0.22em', color: C.grey}}>DAY <span style={{color: C.glow}}>{String(Math.max(1, days)).padStart(3, '0')}</span> / 365</div>
            <svg width={1080} height={700} style={{position: 'absolute', left: 0, top: 930}}>
              {range(365).map((i) => {
                const c = i % 25, r = Math.floor(i / 25), on = i < days;
                const fresh = on && i > days - 12;
                return <rect key={i} x={118 + c * 34} y={20 + r * 34} width={28} height={28} rx={7} fill={on ? (fresh ? C.glow : C.b3) : C.deep} stroke={on ? 'none' : C.dim} strokeWidth={1.5} opacity={p(t, T.four + 0.1 + (r * 25 + c) * 0.0016, T.four + 0.5 + (r * 25 + c) * 0.0016)} />;
              })}
            </svg>
          </AbsoluteFill>
        )}

        {/* ========== F: not coffee money → a holiday → a safety net */}
        {fOn > 0.001 && (
          <AbsoluteFill style={{opacity: fOn, filter: fOn < 1 ? `blur(${(1 - fOn) * 12}px)` : undefined}}>
            {/* the number and the coffee it isn't */}
            {(() => {
              const up = p(t, T.holiday - 0.2, T.holiday + 0.3, inOut), gone = p(t, T.net - 0.25, T.net + 0.1, inOut);
              return (
                <div style={{position: 'absolute', top: lerp(760, 600, up), width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40, opacity: 1 - gone}}>
                  <div style={{position: 'relative', opacity: 1 - up, width: 1 + 150 * (1 - up), overflow: 'visible'}}>
                    <Cup t={t} size={130} steam={false} />
                    <div style={{position: 'absolute', left: -20, top: 100, width: 170 * strike, height: 14, borderRadius: 7, background: C.b3, transform: 'rotate(-28deg)', transformOrigin: 'left', boxShadow: '0 0 20px rgba(57,125,255,.8)'}} />
                  </div>
                  <div style={{fontFamily: SANS, fontWeight: 800, fontSize: lerp(190, 120, up), color: '#fff', letterSpacing: '-0.05em'}}>£1,460</div>
                </div>
              );
            })()}
            {pass > 0.001 && (
              <div style={{position: 'absolute', left: 110, top: 900, width: 860, height: 440, opacity: clamp(pass * 2), transform: `translateY(${(1 - pass) * 260}px) rotate(${(1 - pass) * -8}deg)`}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: 36, background: PAPER, boxShadow: '0 40px 90px rgba(0,0,0,.6)', overflow: 'hidden'}}>
                  <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 92, background: C.b3, display: 'flex', alignItems: 'center', padding: '0 40px', fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.24em', color: '#fff'}}>BOARDING PASS</div>
                  <div style={{position: 'absolute', left: 40, top: 130, fontFamily: SANS, fontWeight: 800, fontSize: 88, color: INK, letterSpacing: '-0.04em'}}>LDN</div>
                  <div style={{position: 'absolute', left: 430, top: 130, fontFamily: SANS, fontWeight: 800, fontSize: 88, color: INK, letterSpacing: '-0.04em'}}>SUN</div>
                  <div style={{position: 'absolute', left: 42, top: 232, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.grey}}>London</div>
                  <div style={{position: 'absolute', left: 432, top: 232, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.grey}}>Anywhere warm</div>
                  <svg width={860} height={440} style={{position: 'absolute', left: 0, top: 0}}>
                    <path d="M210,190 Q320,110 420,190" fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="8 10" />
                    {(() => { const u = plane, x = (1 - u) * (1 - u) * 210 + 2 * (1 - u) * u * 320 + u * u * 420, y = (1 - u) * (1 - u) * 190 + 2 * (1 - u) * u * 110 + u * u * 190, a = Math.atan2(2 * (1 - u) * (110 - 190) + 2 * u * (190 - 110), 2 * (1 - u) * 110 + 2 * u * 100) * 180 / Math.PI;
                      return <g transform={`translate(${x} ${y}) rotate(${a})`}><path d="M-22,0 L22,0 M4,0 L-10,-18 M4,0 L-10,18 M-18,0 L-24,-8 M-18,0 L-24,8" stroke={C.b3} strokeWidth={6} strokeLinecap="round" /></g>; })()}
                    <line x1={640} y1={110} x2={640} y2={420} stroke={C.line} strokeWidth={3} strokeDasharray="10 10" />
                    {range(18).map((i) => <rect key={i} x={676 + i * 8} y={330} width={i % 3 ? 3 : 5} height={70} fill={INK} />)}
                  </svg>
                  <div style={{position: 'absolute', left: 660, top: 150, width: 180, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 50, color: C.b3, letterSpacing: '-0.03em'}}>£1,460</div>
                </div>
                <div style={{position: 'absolute', left: 622, top: -18, width: 36, height: 36, borderRadius: 18, background: C.bg}} />
                <div style={{position: 'absolute', left: 622, bottom: -18, width: 36, height: 36, borderRadius: 18, background: C.bg}} />
              </div>
            )}
            {netO > 0.001 && (
              <div style={{position: 'absolute', inset: 0, opacity: netO}}>
                <svg width={1080} height={1920} style={{position: 'absolute'}}>
                  <rect x={150} y={1010} width={20} height={540} rx={10} fill={C.dim} /><rect x={910} y={1010} width={20} height={540} rx={10} fill={C.dim} />
                  {range(6).map((i) => { const y = 1040 + i * 34, d = (60 + sag) * (1 - i * 0.08); return <path key={i} d={`M160,${y} Q540,${y + d * 2} 920,${y}`} fill="none" stroke={C.line} strokeWidth={3} opacity={0.9} />; })}
                  {range(15).map((i) => { const x = 160 + (i + 1) * 47.5, u = (x - 160) / 760, dy = 4 * u * (1 - u); return <path key={'v' + i} d={`M${x},${1040 + dy * (60 + sag)} L${x},${1040 + 170 + dy * (60 + sag) * 0.6}`} stroke={C.line} strokeWidth={2.5} opacity={0.7} />; })}
                </svg>
                {[{w: 300, el: <div style={{width: 300, height: 120, borderRadius: 24, background: PAPER, display: 'flex', alignItems: 'center', gap: 16, padding: '0 26px', boxSizing: 'border-box', boxShadow: '0 20px 40px rgba(0,0,0,.5)'}}><Glyph k="bolt" s={46} c={C.b3} w={2.6} /><div><div style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, color: INK}}>£400</div><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, color: C.grey}}>Boiler repair</div></div></div>, x: 230},
                  {w: 150, el: <div style={{width: 150, height: 150, borderRadius: 36, background: PAPER, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(0,0,0,.5)'}}><Glyph k="phone" s={92} c={INK} w={2} /><svg width={150} height={150} style={{position: 'absolute'}}><path d="M70,48 L82,70 L66,82 L80,104" stroke={C.b3} strokeWidth={4} fill="none" /></svg></div>, x: 580},
                  {w: 150, el: <div style={{width: 150, height: 150, borderRadius: 36, background: PAPER, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(0,0,0,.5)'}}><Glyph k="car" s={96} c={INK} w={2} /></div>, x: 750}].map((o, i) => {
                  const d = drops[i], u = clamp((t - d) / 0.42), land = 1060 + (60 + sag) * 0.9 - (i === 0 ? 120 : 150);
                  const y = t < d ? -300 : lerp(-300, land, u * u);
                  return <div key={i} style={{position: 'absolute', left: o.x, top: y, transform: `rotate(${(1 - u) * (i - 1) * 30 + (i - 1) * 6}deg)`, opacity: t < d ? 0 : 1}}>{o.el}</div>;
                })}
              </div>
            )}
          </AbsoluteFill>
        )}

        {/* ========== G: so don't delete the app */}
        {gOn > 0.001 && (
          <AbsoluteFill style={{perspective: 2200}}>
            <Phone style={{opacity: gOn, transform: `translateY(${(1 - p(t, T.dontDelete - 0.1, T.dontDelete + 0.35)) * 220}px) rotateY(${gFlip * 90}deg)`}}>
              <Home t={t} jiggle={jig} badge={badge} />
              {(() => { const ok = p(t, T.dontDelete + 1.05, T.dontDelete + 1.35, back); return ok > 0.001 ? <div style={{position: 'absolute', left: BANK.x - 14, top: BANK.y - 14, width: 120, height: 120, borderRadius: 34, border: `4px solid ${C.glow}`, opacity: ok * (1 - p(t, T.edit - 0.4, T.edit - 0.2)), transform: `scale(${0.8 + 0.2 * ok})`, boxShadow: '0 0 30px rgba(141,181,255,.6)'}} /> : null; })()}
            </Phone>
          </AbsoluteFill>
        )}

        {/* ========== H: a new page — one line you'd be proud to read */}
        {hOn > 0.001 && (
          <AbsoluteFill style={{perspective: 2200}}>
            <Book style={{opacity: clamp(hOn * 1.3), transform: `rotateY(${(-hFlipIn + hFlipOut) * 90}deg)`}}>
              <Page>
                <PageHead day="MONDAY" month="DECEMBER" />
                {t < T.addLine && <div style={{position: 'absolute', left: 124, top: 152, width: 5, height: 60, background: C.b3, opacity: Math.floor(t * 3) % 2 ? 1 : 0.15}} />}
                <Hand t={t} at={T.addLine + 0.1} dur={1.1} top={152} size={60} color={C.b3}>07:00 — £5 into savings.</Hand>
                {['TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d, i) => (
                  <Hand key={d} t={t} at={T.morning + 0.05 + i * 0.16} dur={0.3} top={226 + i * 62} size={40} color={C.b3}><span style={{fontFamily: MONO, fontStyle: 'normal', fontWeight: 700, fontSize: 28, letterSpacing: '0.12em'}}>{d} 07:00 &nbsp;+£5.00 ✓</span></Hand>
                ))}
                {/* the savings jar */}
                <div style={{position: 'absolute', left: 230, top: 560, width: 280, height: 380, opacity: p(t, T.addLine + 0.6, T.addLine + 1.1), transform: `translateY(${(1 - p(t, T.addLine + 0.6, T.addLine + 1.2)) * 60}px)`}}>
                  <svg width={280} height={380} viewBox="0 0 280 380" style={{position: 'absolute'}}>
                    <defs><clipPath id="jar"><path d="M40,70 H240 V330 Q240,370 200,370 H80 Q40,370 40,330 Z" /></clipPath></defs>
                    <g clipPath="url(#jar)">
                      <rect x={40} y={370 - 300 * (0.08 + 0.85 * jarLvl)} width={200} height={300} fill={C.b3} opacity={0.9} />
                      {range(14).map((i) => <ellipse key={i} cx={60 + (i % 5) * 40 + (Math.floor(i / 5) % 2) * 20} cy={370 - 300 * (0.08 + 0.85 * jarLvl) + 18 + Math.floor(i / 5) * 26} rx={20} ry={7} fill={C.glow} opacity={0.75} />)}
                    </g>
                    <path d="M40,70 H240 V330 Q240,370 200,370 H80 Q40,370 40,330 Z" fill="none" stroke={INK} strokeWidth={8} />
                    <rect x={56} y={30} width={168} height={44} rx={12} fill={INK} />
                    <rect x={110} y={44} width={60} height={10} rx={5} fill={C.b3} />
                  </svg>
                </div>
                {coinTimes.map((c, i) => { const u = clamp((t - c) / 0.4); if (u <= 0 || u >= 1) return null; return <div key={i} style={{position: 'absolute', left: 345, top: lerp(360, 640, u * u), width: 52, height: 52, borderRadius: 26, background: `radial-gradient(circle at 35% 35%, #fff, ${C.glow} 45%, ${C.b3})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 24, color: INK, transform: `rotate(${u * 300}deg)`}}>£5</div>; })}
              </Page>
            </Book>
            {excuse > 0.001 && excusePop < 0.999 && (
              <div style={{position: 'absolute', left: 520, top: 1140, opacity: clamp(excuse * 2) * (1 - excusePop), transform: `scale(${(0.6 + 0.4 * excuse) * (1 + excusePop * 0.4)})`, filter: excusePop > 0 ? `blur(${excusePop * 10}px)` : undefined}}><Bubble text={typedEx || ' '} tail="l" size={48} /></div>
            )}
            {excusePop > 0 && excusePop < 1 && <div style={{position: 'absolute', left: 700 - 170 * excusePop, top: 1190 - 170 * excusePop, width: 340 * excusePop, height: 340 * excusePop, borderRadius: '50%', border: `3px solid rgba(141,181,255,${1 - excusePop})`}} />}
          </AbsoluteFill>
        )}

        {/* ========== I: same phone, same app, a different story */}
        {iOn > 0.001 && (
          <AbsoluteFill style={{perspective: 2200}}>
            <Phone style={{opacity: iOn, transform: `rotateY(${(iFlipIn * -90) + iFlipOut * 90}deg)`}}>
              <Home t={t} press={Math.sin(clamp((t - T.sameApp + 0.1) / 0.2) * Math.PI)} />
              {iApp > 0.001 && (
                <div style={{position: 'absolute', inset: 0, transformOrigin: `${BANK.x + 46}px ${BANK.y + 46}px`, transform: `scale(${0.18 + 0.82 * iApp})`, opacity: clamp(iApp * 2), overflow: 'hidden', borderRadius: 66 * (1 - iApp) + 10}}>
                  <BankApp scroll={story * 210} blur={Math.abs(story2 - story) * fps * 210 / 400} label="Savings" balance={<Roll v={Math.round(1825 * story)} dv={story < 1 ? 1.4 : 0} prefix="£" />}
                    rows={<><Section s="EVERY MORNING" />{range(12).map((i) => <RowView key={i} r={{g: 'save', name: 'Savings', sub: `${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i % 7]} · 07:00`, amt: '+£5.00', blue: true}} />)}</>} />
                </div>
              )}
            </Phone>
          </AbsoluteFill>
        )}

        {/* ========== J: the diary closes — make next month worth reading */}
        {jOn > 0.001 && (
          <AbsoluteFill style={{perspective: 2200}}>
            <div style={{position: 'absolute', left: 260, top: 700, width: 560, height: 760, borderRadius: 34, background: `linear-gradient(150deg, #26304A, ${C.deep} 45%, #10151F)`, boxShadow: '0 60px 140px rgba(0,0,0,.8), inset 0 0 0 2px #303C56, 0 0 120px rgba(57,125,255,.22)', opacity: clamp(jOn * 1.3), transform: `rotateY(${-jFlip * 90}deg) scale(${1 + 0.04 * p(t, T.final, T.brand, inOut)})`}}>
              <div style={{position: 'absolute', inset: 30, borderRadius: 18, border: '2px solid rgba(201,209,222,.28)'}} />
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 34, borderRadius: '34px 0 0 34px', background: '#0F141F'}} />
              <div style={{position: 'absolute', left: 380, top: 760 - 10, width: 34, height: 80, background: C.b3, clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)'}} />
              <div style={{position: 'absolute', left: lerp(620, 470, strap), top: -6, width: 38, height: 772, borderRadius: 12, background: '#0A0D14', boxShadow: '-6px 0 18px rgba(0,0,0,.5)'}} />
              <svg width={120} height={120} viewBox="-60 -60 120 120" style={{position: 'absolute', left: 220, top: 320, opacity: 0.85}}>
                <path d="M0,-46 L9,-9 L46,0 L9,9 L0,46 L-9,9 L-46,0 L-9,-9 Z" fill={C.b3} />
              </svg>
            </div>
          </AbsoluteFill>
        )}

        {HEADS.map((h, i) => <Head key={i} t={t} h={h} />)}
      </AbsoluteFill>

      <CrownOutro t={t} at={T.brand} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
