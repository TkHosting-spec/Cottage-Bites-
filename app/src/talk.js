// Sending a message to the current mentor. The thread lives on the phone; the server only sees the last few turns.
import { getState, addMsg, mentorContext } from './store.js';
import { mentorById, isFigure } from './mentors.js';
import { askMentor } from './api.js';

export const currentMentor = (s = getState()) => mentorById(s.mentorId, s.customMentor);
export const mentorRef = m => ({ kind: isFigure(m) ? 'figure' : 'archetype', id: m.id, name: m.name });

export async function talk(text) {
  const s = getState(), m = currentMentor(s);
  addMsg(m.id, 'user', text);
  const thread = getState().threads[m.id] || [];
  const r = await askMentor(mentorRef(m), thread.slice(-16).map(x => ({ role: x.role, text: x.text })), mentorContext(getState()));
  addMsg(m.id, 'assistant', r.text);
  return r;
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
