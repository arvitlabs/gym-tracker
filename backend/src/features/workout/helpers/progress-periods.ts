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

/**
 * The moment a local date begins. PostgreSQL may not know the older zone names
 * that browsers report, such as Asia/Calcutta, so this is not left to SQL.
 */
export function startOfDay(date: string, timeZone: string) {
  const wall = Date.parse(date + 'T00:00:00Z');
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone,
    calendar: 'gregory',
    numberingSystem: 'latn',
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  });
  const offset = (time: number) => {
    const parts = Object.fromEntries(
      format
        .formatToParts(new Date(time))
        .map(({ type, value }) => [type, Number(value)]),
    );
    return (
      Date.UTC(
        parts.year,
        parts.month - 1,
        parts.day,
        parts.hour,
        parts.minute,
        parts.second,
      ) - time
    );
  };
  // The second pass uses the offset in force at that local midnight.
  return new Date(wall - offset(wall - offset(wall)));
}
