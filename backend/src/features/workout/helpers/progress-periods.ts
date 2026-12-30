const dayMs = 86400000;
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);

/** Monday-to-Sunday weeks and the calendar month around a local date. */
export function progressPeriods(today: string) {
  const time = Date.parse(today + 'T00:00:00Z');
  const monday = time - ((new Date(time).getUTCDay() + 6) % 7) * dayMs;
  const lastWeek = iso(monday - 7 * dayMs);
  const month = today.slice(0, 8) + '01';
  return {
    week: iso(monday),
    from: lastWeek < month ? lastWeek : month,
    tomorrow: iso(time + dayMs),
  };
}
