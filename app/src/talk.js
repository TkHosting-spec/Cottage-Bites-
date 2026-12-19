import { track } from './telemetry.js';
// Sending a message to the current mentor. The thread lives on the phone (and syncs to the account); the server sees the last turns.
// One message is in flight at a time, app-wide, so double taps, Enter + click or switching tabs can never send twice.
// A message that fails stays in the thread marked "Not sent" with a retry; retrying re-sends that same message, never a copy.
import { useEffect, useState } from 'preact/hooks';
import { getState, update, addMsg, setMsg, mentorContext } from './store.js';
import { mentorById, isFigure } from './mentors.js';
import { askMentor, errText } from './api.js';

export const currentMentor = (s = getState()) => mentorById(s.mentorId, s.customMentor);
export const mentorRef = m => ({ kind: isFigure(m) ? 'figure' : 'archetype', id: m.id, name: m.name });

let inflight = null; const tsubs = new Set();
const setInflight = v => { inflight = v; tsubs.forEach(f => f(v)); };
// which mentor is answering right now (null when idle); survives leaving and reopening the screen
export function useTalking() {
  const [v, set] = useState(inflight);
  useEffect(() => { tsubs.add(set); set(inflight); return () => tsubs.delete(set); }, []);
  return v;
}

// A message still marked "sending" when the app starts was cut off by a refresh or a closed tab: offer a retry.
update(d => { for (const t of Object.values(d.threads || {})) for (const x of t) if (x.status === 'sending') { x.status = 'failed'; x.error = 'Not sent'; } }, { touch: false });

export async function talk(text, retryId) {
  if (inflight) return null;
  const m = currentMentor();
  text = String(text || '').trim();
  let id = retryId;
  if (id) {   // move the failed message to the end and send it again
    const old = (getState().threads[m.id] || []).find(x => x.id === id); if (!old) return null;
    text = old.text; setMsg(m.id, id, null);
  }
  if (!text) return null;
  id = addMsg(m.id, 'user', text, { status: 'sending' });
  setInflight(m.id);
  try {
    // history = every delivered turn, ending with this message
    const thread = (getState().threads[m.id] || []).filter(x => x.id === id || !x.status);
    const r = await askMentor(mentorRef(m), thread.slice(-16).map(x => ({ role: x.role, text: x.text })), mentorContext(getState()));
    setMsg(m.id, id, { status: null, error: null, code: null });
    addMsg(m.id, 'assistant', r.text); track('mentor_ok');
    return r;
  } catch (e) {
    setMsg(m.id, id, { status: 'failed', error: errText(e), code: e && e.code }); track('mentor_fail');
    throw e;
  } finally { setInflight(null); }
}

// Voice: the device's own speech engine reads replies (an original voice, never a copy of a real person's).
export function speak(text, onEnd) {
  if (!('speechSynthesis' in window)) { onEnd && onEnd(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const vs = speechSynthesis.getVoices();
  u.voice = vs.find(v => /en-GB/i.test(v.lang) && /male|daniel|arthur|george/i.test(v.name)) || vs.find(v => /en-GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  u.rate = 1.02; u.pitch = 0.95;
  u.onend = () => onEnd && onEnd(); u.onerror = () => onEnd && onEnd();
  speechSynthesis.speak(u);
}
export const canListen = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
export function listen({ onText, onEnd }) {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return null;
  const r = new R(); r.lang = navigator.language || 'en-GB'; r.interimResults = true; r.continuous = false;
  let final = '';
  r.onresult = e => { let t = ''; for (const res of e.results) { t += res[0].transcript; if (res.isFinal) final = t; } onText(t, false); };
  r.onend = () => onEnd(final.trim());
  r.onerror = () => {};
  r.start();
  return r;
}
