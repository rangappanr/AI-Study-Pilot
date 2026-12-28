// Builds downloadable .ics calendar files (RFC 5545) from exams and plan tasks.

function icsEscape(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function icsDate(date: string, time = '09:00'): string {
  const [y, m, d] = date.split('-');
  const [hh, mm] = time.split(':');
  return `${y}${m}${d}T${hh}${mm}00`;
}

function stampNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
}

interface IcsEvent {
  uid: string;
  date: string;
  startTime?: string;
  endTime?: string;
  allDay?: boolean;
  title: string;
  description?: string;
}

function buildIcs(events: IcsEvent[], calendarName: string): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//StudyPilot AI//Exam Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(calendarName)}`,
  ];
  for (const ev of events) {
    if (ev.allDay || !ev.startTime || !ev.endTime) {
      const [y, m, d] = ev.date.split('-');
      const endDate = new Date(ev.date + 'T00:00:00');
      endDate.setDate(endDate.getDate() + 1);
      const endY = endDate.getFullYear();
      const endM = String(endDate.getMonth() + 1).padStart(2, '0');
      const endD = String(endDate.getDate()).padStart(2, '0');
      lines.push(
        'BEGIN:VEVENT',
        `UID:${ev.uid}@studypilot`,
        `DTSTAMP:${stampNow()}`,
        `DTSTART;VALUE=DATE:${y}${m}${d}`,
        `DTEND;VALUE=DATE:${endY}${endM}${endD}`,
        `SUMMARY:${icsEscape(ev.title)}`,
        ...(ev.description ? [`DESCRIPTION:${icsEscape(ev.description)}`] : []),
        'END:VEVENT'
      );
    } else {
      lines.push(
        'BEGIN:VEVENT',
        `UID:${ev.uid}@studypilot`,
        `DTSTAMP:${stampNow()}`,
        `DTSTART:${icsDate(ev.date, ev.startTime)}`,
        `DTEND:${icsDate(ev.date, ev.endTime)}`,
        `SUMMARY:${icsEscape(ev.title)}`,
        ...(ev.description ? [`DESCRIPTION:${icsEscape(ev.description)}`] : []),
        'END:VEVENT'
      );
    }
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcs(filename: string, calendarName: string, events: IcsEvent[]): void {
  const blob = new Blob([buildIcs(events, calendarName)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface PdfRow {
  heading: string;
  rows: { cols: string[] }[];
}

export function downloadPdf(filename: string, title: string, sections: PdfRow[]): void {
  const win = window.open('', '_blank');
  if (!win) throw new Error('Popup blocked — allow popups to export as PDF.');
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sectionHtml = sections
    .map(
      (sec) => `<h2 style="color:#0286c4;font-family:sans-serif;margin:24px 0 8px;">${esc(sec.heading)}</h2>
      <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px;">
        ${sec.rows
          .map(
            (r, i) => `<tr style="background:${i % 2 === 0 ? '#f0faff' : 'white'};">
              ${r.cols.map((c) => `<td style="padding:8px 10px;border:1px solid #b9ebfd;color:#0c466c;">${esc(c)}</td>`).join('')}
            </tr>`
          )
          .join('')}
      </table>`
    )
    .join('');
  win.document.write(`<!doctype html><html><head><title>${esc(title)}</title></head>
    <body style="margin:24px;">
      <h1 style="color:#0768a2;font-family:sans-serif;">${esc(title)}</h1>
      ${sectionHtml}
    </body></html>`);
  win.document.close();
  win.focus();
  win.print();
}
