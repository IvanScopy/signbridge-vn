/** Format epoch ms as a short Vietnamese relative time like the History design. */
export function formatRelative(ts: number, now = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((now - ts) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24 && sameDay(ts, now)) return `${diffHr} giờ`;
  // Yesterday or older — include clock for same-week recency.
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  if (isYesterday(ts, now)) return `Hôm qua, ${hh}:${mm}`;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}, ${hh}:${mm}`;
}

/** Returns the date-bucket label used to group history rows. */
export function dateLabel(ts: number, now = Date.now()): string {
  if (sameDay(ts, now)) return 'Hôm nay';
  if (isYesterday(ts, now)) return 'Hôm qua';
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function sameDay(a: number, b: number): boolean {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

function isYesterday(ts: number, now: number): boolean {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  return sameDay(ts, yesterday.getTime());
}
