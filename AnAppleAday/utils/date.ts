/** Local calendar YYYY-MM-DD (matches AsyncStorage check-in keys). */
export function getLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getTodayKey(): string {
  return getLocalDateKey(new Date());
}
