// Device features used only when the person taps for them: the system share sheet and the calendar.
import { track } from './telemetry.js';
import { toast } from './ui.jsx';

export async function shareText({ title, text, url = location.origin }) {
  try {
    if (navigator.share) { await navigator.share({ title, text, url }); track('share'); return; }
    await navigator.clipboard.writeText(`${text} ${url}`); toast('Copied. Paste it anywhere.'); track('share');
  } catch (e) { if (e && e.name !== 'AbortError') toast('Couldn’t open sharing on this device.'); }
}

// A one-off all-day event with a reminder the morning before. The phone asks which calendar to add it to.
export function addToCalendar({ title, date, note = '' }) {
  const d = String(date).replace(/-/g, ''), next = new Date(date + 'T12:00'); next.setDate(next.getDate() + 1);
  const d2 = next.toISOString().slice(0, 10).replace(/-/g, ''), esc = x => String(x).replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Millionaire Habits OS//Proof//EN', 'BEGIN:VEVENT',
    `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@proof`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d2}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(note)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT15H', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), a = document.createElement('a');
  a.href = url; a.download = 'stepping-stone.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  track('calendar_add');
}
