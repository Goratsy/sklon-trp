/** Переводит время "HH:mm" в минуты с полуночи */
function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

/** Переводит минуты с полуночи в "HH:mm" */
function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Объединяет одинаковые и пересекающиеся/смежные временные промежутки.
 * Два промежутка объединяются, если они совпадают или конец одного >= начало другого.
 */
export function mergeTimeIntervals(
  intervals: { startTime: string; endTime: string }[],
): { startTime: string; endTime: string }[] {
  if (intervals.length <= 1) return intervals;
  const sorted = [...intervals].toSorted(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime),
  );
  const result: { startTime: string; endTime: string }[] = [];
  let cur = {
    endTime: sorted[0].endTime,
    startTime: sorted[0].startTime,
  };
  for (let i = 1; i < sorted.length; i++) {
    const start = timeToMinutes(sorted[i].startTime);
    const end = timeToMinutes(sorted[i].endTime);
    const curEnd = timeToMinutes(cur.endTime);
    if (start <= curEnd) {
      cur.endTime = minutesToTime(Math.max(curEnd, end));
    } else {
      result.push(cur);
      cur = { endTime: sorted[i].endTime, startTime: sorted[i].startTime };
    }
  }
  result.push(cur);
  return result;
}
