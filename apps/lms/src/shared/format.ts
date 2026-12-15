const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export const formatDate = (iso: string) => dateFmt.format(new Date(`${iso.slice(0, 10)}T00:00:00`));
export const formatDateTime = (iso: string) => timeFmt.format(new Date(iso));
export const formatRange = (from: string, to: string) =>
  from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`;

/** Local date-time as 'YYYY-MM-DDTHH:mm' (what <input type="datetime-local"> and date+time pairs use). */
export const toLocalInput = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
export const daysBetween = (a: Date, b: Date) => Math.ceil((b.getTime() - a.getTime()) / 86_400_000);

/** Copy of a record without one key. */
export function without<T>(obj: Record<string, T>, key: string): Record<string, T> {
  const next = { ...obj };
  delete next[key];
  return next;
}

const rtf = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' });
/** "just now", "5 min ago", "yesterday", "3 days ago". Dates older than a month show as a date. */
export function timeAgo(date: Date | string, now = new Date()) {
  const d = typeof date === 'string' ? new Date(date) : date;
  const sec = Math.round((d.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(sec);
  if (abs < 45) return 'just now';
  if (abs < 3600)
    return rtf
      .format(Math.round(sec / 60), 'minute')
      .replace('minutes', 'min')
      .replace('minute', 'min');
  if (abs < 86_400) return rtf.format(Math.round(sec / 3600), 'hour');
  if (abs < 30 * 86_400) return rtf.format(Math.round(sec / 86_400), 'day');
  return dateFmt.format(d);
}
