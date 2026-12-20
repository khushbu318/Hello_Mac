// reminders.js — Care habits renderer with copy-ready reminder text and downloadable .ics calendar export.

import { copyText, escapeHtml, showToast } from './utils.js';

function pad(n) {
  return String(n).padStart(2, '0');
}

function formatIcsDate(date) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T100000`;
}

function escapeIcsText(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function buildIcsFile(routines) {
  const startBase = new Date();
  startBase.setDate(startBase.getDate() + 1);
  const stamp = `${startBase.getUTCFullYear()}${pad(startBase.getUTCMonth() + 1)}${pad(startBase.getUTCDate())}T090000Z`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hello_Mac//Care Reminders//EN',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Hello_Mac Care Routines',
  ];

  routines.forEach((routine, idx) => {
    const start = new Date(startBase);
    start.setDate(start.getDate() + idx);
    const description = routine.tasks.map((t, i) => `${i + 1}. ${t}`).join('\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:hello-mac-${routine.id}@local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${formatIcsDate(start)}`,
      `DURATION:PT15M`,
      `RRULE:${routine.rrule}`,
      `SUMMARY:${escapeIcsText(`Hello_Mac — ${routine.label} Mac care`)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
}

function buildPlainText(routines) {
  return routines
    .map(
      (routine) =>
        `${routine.label.toUpperCase()} (${routine.summary})\n` +
        routine.tasks.map((t) => `- [ ] ${t}`).join('\n')
    )
    .join('\n\n');
}

function downloadIcs(content, filename) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Downloaded calendar reminders (.ics)');
}

export function renderHabitsSection(container, data) {
  if (!container || !data) return;
  const routines = data.routines || [];
  const plainText = buildPlainText(routines);

  const cards = routines
    .map(
      (r) => `
      <article class="card">
        <div class="card-title-row">
          <h3>${escapeHtml(r.label)}</h3>
          <span class="badge badge-recommended">${escapeHtml(r.tasks.length)} items</span>
        </div>
        <p class="meta-line" style="margin-bottom: var(--space-3);">${escapeHtml(r.summary)}</p>
        <ul class="list-tight">
          ${r.tasks.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
        </ul>
      </article>`
    )
    .join('');

  container.innerHTML = `
    <div class="grid-2">${cards}</div>

    <div class="card">
      <div class="card-title-row">
        <div>
          <h3>Save these as reminders</h3>
          <p class="meta-line" style="margin-bottom: 0;">Download a recurring calendar file for Apple Calendar / Google Calendar, or copy plain text straight into the Reminders or Notes app. No browser notification permissions required.</p>
        </div>
      </div>
      <div class="button-row" style="margin: var(--space-3) 0;">
        <button type="button" class="btn btn-primary" id="download-ics-btn">Download .ics calendar file</button>
        <button type="button" class="btn" id="copy-reminders-btn">Copy reminder text</button>
      </div>
      <label for="reminder-text-area" class="sr-only">Copy-ready care reminders text</label>
      <textarea id="reminder-text-area" class="reminder-preview" rows="9" readonly>${escapeHtml(plainText)}</textarea>
    </div>
  `;

  container.querySelector('#download-ics-btn')?.addEventListener('click', () => {
    downloadIcs(buildIcsFile(routines), 'hello-mac-care-reminders.ics');
  });

  container.querySelector('#copy-reminders-btn')?.addEventListener('click', () => {
    copyText(plainText, 'Copied care routines to clipboard');
  });
}
