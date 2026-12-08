'use client';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { State, uid, today, monday, add } from './model';
import { seed } from './seed';

const key = 'miturno.demo.v1';
type Database = { active: string; spaces: Record<string, State> };
export type Update = (
  fn: (s: State) => void,
  msg: string,
  target?: string,
) => void;
type DemoService = {
  s: State;
  update: Update;
  reset: () => void;
  toast: (msg: string) => void;
  companies: { id: string; name: string }[];
  switchCompany: (id: string) => void;
  createCompany: (
    name: string,
    admin: string,
    sector: string,
    size: string,
    plan: string,
  ) => void;
};
const Context = createContext<DemoService | null>(null);
export const useDemo = () => useContext(Context)!;
function readDatabase(): Database {
  const raw = JSON.parse(localStorage.getItem(key) || 'null');
  if (raw?.spaces?.[raw.active]) return raw;
  return {
    active: 'mirador',
    spaces: { mirador: raw?.version === 1 ? raw : seed() },
  };
}
function extendCalendar(s: State) {
  const w = monday(today()),
    old = s.prefs.seedWeek;
  if (!old || old >= w) return;
  const fresh = seed(),
    end = add(old, 27),
    ids = new Set(s.employees.filter((e) => e.active).map((e) => e.id));
  const existing = new Set(s.shifts.map((x) => x.emp + '|' + x.date));
  s.shifts.push(
    ...fresh.shifts.filter(
      (x) =>
        x.date > end && ids.has(x.emp) && !existing.has(x.emp + '|' + x.date),
    ),
  );
  s.prefs.seedWeek = w;
}
export function Repository({ children }: { children: ReactNode }) {
  const [db, set] = useState<Database | null>(null),
    [msg, show] = useState('');
  useEffect(() => {
    const read = () => {
      try {
        const data = readDatabase();
        extendCalendar(data.spaces[data.active]);
        set(data);
      } catch {
        set({ active: 'mirador', spaces: { mirador: seed() } });
      }
    };
    read();
    const sync = (e: StorageEvent) => {
      if (e.key === key) read();
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  useEffect(() => {
    if (msg) {
      const id = setTimeout(() => show(''), 3600);
      return () => clearTimeout(id);
    }
  }, [msg]);
  function commit(fn: (data: Database) => void, message: string) {
    try {
      const data = readDatabase();
      extendCalendar(data.spaces[data.active]);
      fn(data);
      localStorage.setItem(key, JSON.stringify(data));
      set(data);
      show(message);
    } catch {
      show(
        'No se pudo guardar. Comprueba el espacio disponible en este navegador.',
      );
    }
  }
  const update: Update = (fn, m, target) =>
    commit((data) => {
      const s = data.spaces[data.active];
      const before = new Set(s.published);
      const original = s.shifts.slice();
      fn(s);
      s.snapshots ??= {};
      for (const w of before)
        if (!s.published.includes(w))
          s.snapshots[w] = original.filter((x) => monday(x.date) === w);
      for (const w of s.published) delete s.snapshots[w];
      s.log.unshift(m);
      if (target !== undefined)
        s.notices.unshift({
          id: uid(),
          title: m,
          detail: 'Actualización de ' + s.company,
          emp: target,
          date: today(),
          read: false,
        });
    }, m);
  if (!db) return <main className="loading">Cargando MiTurno…</main>;
  const s = db.spaces[db.active];
  return (
    <Context.Provider
      value={{
        s,
        update,
        companies: Object.entries(db.spaces).map(([id, a]) => ({
          id,
          name: a.company,
        })),
        switchCompany: (id) =>
          commit((data) => {
            if (data.spaces[id]) data.active = id;
          }, 'Empresa seleccionada'),
        createCompany: (company, admin, sector, size, plan) =>
          commit((data) => {
            const id = uid(),
              space = { ...seed(), company, admin, sector, plan };
            space.prefs.size = size;
            data.spaces[id] = space;
            data.active = id;
          }, 'Empresa de demostración creada'),
        reset: () =>
          commit((data) => {
            data.active = 'mirador';
            data.spaces = { mirador: seed() };
          }, 'Datos de demostración restablecidos'),
        toast: show,
      }}
    >
      {children}
      {msg && (
        <div role="status" className="toast">
          {msg}
        </div>
      )}
    </Context.Provider>
  );
}
