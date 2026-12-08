import { Shift, work, mins } from './model';
export function overlap(s: Shift, arr: Shift[]) {
  const start = (v: Shift) =>
    Date.parse(v.date + 'T00:00:00Z') / 60000 + (work(v) ? mins(v.start) : 0);
  const end = (v: Shift) =>
    start(v) + (work(v) ? (mins(v.end) - mins(v.start) + 1440) % 1440 : 1440);
  return (
    s.emp &&
    arr.some(
      (v) =>
        v.emp === s.emp &&
        v.id !== s.id &&
        start(v) < end(s) &&
        start(s) < end(v),
    )
  );
}
