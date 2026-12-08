export type Employee = {
  id: string;
  name: string;
  job: string;
  dep: string;
  email: string;
  phone: string;
  hours: number;
  active: boolean;
  balance: number;
  avatar?: number;
};
export type Shift = {
  id: string;
  emp: string;
  date: string;
  start: string;
  end: string;
  rest: number;
  kind: string;
  note: string;
};
export type RequestItem = {
  id: string;
  emp: string;
  kind: string;
  date: string;
  end: string;
  note: string;
  status: string;
  peer?: string;
  start?: string;
  finish?: string;
};
export type Punch = {
  id: string;
  emp: string;
  start: number;
  end: number;
  breakStart: number;
  rest: number;
};
export type Doc = {
  id: string;
  name: string;
  category: string;
  date: string;
  emp: string;
};
export type Notice = {
  id: string;
  title: string;
  detail: string;
  emp: string;
  read: boolean;
  date: string;
};
export type State = {
  version: 1;
  company: string;
  sector: string;
  sites: string[];
  zone: string;
  plan: string;
  admin: string;
  employees: Employee[];
  departments: { name: string; lead: string }[];
  shifts: Shift[];
  requests: RequestItem[];
  punches: Punch[];
  docs: Doc[];
  notices: Notice[];
  published: string[];
  snapshots?: Record<string, Shift[]>;
  prefs: Record<string, string>;
  log: string[];
};
export const uid = () => crypto.randomUUID();
export function dateKey(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
export const today = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(
    new Date(),
  );
export function add(d: string, n: number) {
  const a = new Date(d + 'T12:00:00');
  a.setDate(a.getDate() + n);
  return dateKey(a);
}
export const monday = (d: string) =>
  add(d, -((new Date(d + 'T12:00:00').getDay() + 6) % 7));
export const fmt = (
  d: string,
  o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' },
) => new Date(d + 'T12:00:00').toLocaleDateString('es-ES', o);
export const mins = (t: string) =>
  Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export const work = (s: Shift) =>
  ['Mañana', 'Tarde', 'Noche', 'Partido'].includes(s.kind);
export const duration = (s: Shift) =>
  work(s)
    ? Math.max(0, (((mins(s.end) - mins(s.start) + 1440) % 1440) - s.rest) / 60)
    : 0;
export const num = (n: number) =>
  n.toLocaleString('es-ES', { maximumFractionDigits: 1 });
export const kinds = [
  'Mañana',
  'Tarde',
  'Noche',
  'Partido',
  'Libre',
  'Vacaciones',
  'Baja',
  'Ausencia',
];
export const reqTypes = [
  'Vacaciones',
  'Día libre',
  'Cambio de turno',
  'Intercambio de turno',
  'Ausencia',
];
export const empName = (s: State, id: string) =>
  s.employees.find((e) => e.id === id)?.name || 'Sin asignar';
export const punchHours = (p: Punch, now = Date.now()) =>
  Math.max(
    0,
    (p.end || now) - p.start - p.rest - (p.breakStart ? now - p.breakStart : 0),
  ) / 3600000;
export const inWeek = (d: string, w: string) => d >= w && d <= add(w, 6);
export function csv(name: string, rows: (string | number)[][]) {
  const data = rows
    .map((r) =>
      r
        .map(
          (v) =>
            '"' +
            String(v)
              .replace(/^[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(';'),
    )
    .join('\r\n');
  const u = URL.createObjectURL(
    new Blob(['\ufeff' + data], { type: 'text/csv;charset=utf-8' }),
  );
  const a = document.createElement('a');
  a.href = u;
  a.download = name + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}

export function employeeShifts(s: State) {
  return [
    ...s.shifts.filter((x) => s.published.includes(monday(x.date))),
    ...Object.values(s.snapshots || {}).flat(),
  ];
}
