// Voice session (Pro). Tap to talk; the mentor answers out loud with live captions.
import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore } from '../store.js';
import { isFigure, LABEL } from '../mentors.js';
import { isPro, errText } from '../api.js';
import { currentMentor, talk, speak, listen, canListen } from '../talk.js';
import { Orb, Icon, toast } from '../ui.jsx';

const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function Call() {
  const s = useStore(), m = currentMentor(s);
  const [phase, setPhase] = useState('ready'), [caption, setCaption] = useState(''), [heard, setHeard] = useState(''), [secs, setSecs] = useState(0), [typed, setTyped] = useState('');
  const rec = useRef(null), alive = useRef(true);
  useEffect(() => { const t = setInterval(() => setSecs(x => x + 1), 1000); return () => { clearInterval(t); alive.current = false; window.speechSynthesis && speechSynthesis.cancel(); rec.current && rec.current.abort && rec.current.abort(); }; }, []);
  if (!isPro()) { location.hash = '#/plans'; return null; }

  const ask = async text => {
    setHeard(text); setPhase('thinking');
    try {
      const r = await talk(text);
      if (!alive.current) return;
      if (!r) { toast('Your mentor is still answering the last message.'); setPhase('ready'); return; }
      setCaption(r.text); setPhase('speaking');
      speak(r.text, () => alive.current && setPhase('ready'));
    } catch (e) { toast(errText(e)); setPhase('ready'); }
  };
  const mic = () => {
    if (phase === 'speaking') { speechSynthesis.cancel(); setPhase('ready'); return; }
    if (phase === 'listening') { rec.current && rec.current.stop(); return; }
    if (phase !== 'ready') return;
    setPhase('listening'); setHeard('');
    rec.current = listen({ onText: t => setHeard(t), onEnd: t => { rec.current = null; if (t) ask(t); else setPhase('ready'); } });
  };
  const hint = { ready: 'Tap the mic and talk', listening: 'Listening… tap to send', thinking: 'Thinking…', speaking: 'Speaking · tap to interrupt' }[phase];

  const live = phase === 'speaking' || phase === 'listening';
  return <div class={'call' + (live ? '' : ' idle')}>
    <span class="tag" style={{ background: 'rgba(255,255,255,.06)', borderColor: 'transparent' }}><span style={{ width: 8, height: 8, borderRadius: 4, background: '#4ADE80' }} />{mmss(secs)}</span>
    <div style={{ position: 'relative', margin: '48px 0 0' }}>
      <div class="waves" aria-hidden="true"><span /><span /><span /></div>
      <Orb m={m} size={200} live={live} />
    </div>
    <div style={{ fontSize: 22, fontWeight: 700, marginTop: 40, letterSpacing: '-.03em' }}>{isFigure(m) ? `Learn from ${m.name}` : m.name}</div>
    <div class="faint" style={{ fontSize: 14, marginTop: 4 }}>{hint}</div>
    <div class={'eq' + (live ? ' on' : '')} aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map(() => <i />)}</div>
    <div class="card" style={{ marginTop: 16, width: '100%', textAlign: 'left', minHeight: 96, fontSize: 15, lineHeight: 1.5 }} aria-live="polite">
      {heard && <div class="faint" style={{ fontSize: 13, marginBottom: 8 }}>You: {heard}</div>}
      {caption || <span class="faint">Your mentor can see your plan and today’s score. Ask what to do next.</span>}
    </div>
    {isFigure(m) && <div class="label-note" style={{ textAlign: 'left' }}>{LABEL(m.name)}</div>}
    {!canListen() && <form onSubmit={e => { e.preventDefault(); if (typed.trim()) { ask(typed.trim()); setTyped(''); } }} style={{ display: 'flex', gap: 8, width: '100%', marginTop: 12 }}>
      <input class="input" value={typed} onInput={e => setTyped(e.currentTarget.value)} placeholder="This browser can’t hear you. Type instead." aria-label="Type to your mentor" />
      <button class="btn primary" style={{ width: 52, padding: 0 }} aria-label="Send"><Icon n="send" /></button></form>}
    <div style={{ display: 'flex', gap: 26, alignItems: 'center', marginTop: 'auto', paddingTop: 20 }}>
      <a class="ring-btn" href="#/mentor" aria-label="Show chat"><Icon n="social" /></a>
      <a class="ring-btn end" href="#/mentor" aria-label="End call"><Icon n="x" size={26} sw={2.4} /></a>
      <button class={'ring-btn' + (phase === 'listening' ? ' on' : '')} disabled={!canListen() || phase === 'thinking'} onClick={mic} aria-label="Talk"><Icon n={phase === 'speaking' ? 'speaker' : 'mic'} /></button>
    </div>
  </div>;
}
