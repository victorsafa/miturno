'use client';
import { useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Download,
  Copy,
  Send,
  Sun,
  Sunset,
  Moon,
  Split,
  Palmtree,
  Clock3,
  Layers3,
} from 'lucide-react';
import { overlap } from '@/lib/validation';
import { useDemo } from '@/lib/repository';
import {
  Shift,
  Employee,
  State,
  today,
  monday,
  add,
  fmt,
  num,
  duration,
  work,
  kinds,
  inWeek,
  uid,
  csv,
  empName,
  mins,
  dateKey,
} from '@/lib/model';
import {
  Title,
  Tag,
  Person,
  Form,
  Modal,
  SearchBox,
  Select,
  Empty,
} from './ui';
export const weekDays = (w: string) =>
  Array.from({ length: 7 }, (_, i) => add(w, i));
export const blank = (date: string, emp = ''): Shift => ({
  id: '',
  emp,
  date,
  start: '07:00',
  end: '15:00',
  rest: 0,
  kind: 'Mañana',
  note: '',
});
function dirty(s: State, dates: string[]) {
  s.published = s.published.filter((w) => !dates.some((d) => monday(d) === w));
}
export function ShiftEditor({
  shift,
  close,
}: {
  shift: Shift;
  close: () => void;
}) {
  const { s, update } = useDemo();
  const [item, setItem] = useState(shift);
  return (
    <Modal title={item.id ? 'Editar turno' : 'Crear turno'} close={close}>
      <Form
        key={item.id + '-' + item.date}
        fields={[
          {
            key: 'emp',
            label: 'Empleado',
            optional: true,
            value: item.emp,
            options: [
              ['', 'Sin asignar'],
              ...s.employees
                .filter((e) => e.active || e.id === item.emp)
                .map((e) => [e.id, e.name] as [string, string]),
            ],
          },
          { key: 'date', label: 'Fecha', type: 'date', value: item.date },
          {
            key: 'kind',
            label: 'Tipo de turno',
            value: item.kind,
            options: kinds,
          },
          { key: 'start', label: 'Inicio', type: 'time', value: item.start },
          {
            key: 'end',
            label: 'Fin · si es anterior, termina al día siguiente',
            type: 'time',
            value: item.end,
          },
          {
            key: 'rest',
            label: 'Descanso en minutos',
            type: 'number',
            min: 0,
            max: 1439,
            value: item.rest,
          },
          {
            key: 'note',
            label: 'Observaciones',
            type: 'textarea',
            optional: true,
            value: item.note,
          },
        ]}
        submit={(v) => {
          const n: Shift = {
            ...item,
            id: item.id || uid(),
            emp: v.emp,
            date: v.date,
            kind: v.kind,
            start: v.start,
            end: v.end,
            rest: +v.rest,
            note: v.note,
          };
          if (work(n) && (!duration(n) || mins(n.start) === mins(n.end)))
            return 'Comprueba la duración del turno y del descanso.';
          if (overlap(n, s.shifts))
            return 'El empleado ya tiene un turno o una ausencia en ese horario.';
          update(
            (a) => {
              a.shifts = a.shifts.filter((x) => x.id !== n.id).concat(n);
              dirty(a, [n.date, item.date]);
            },
            'Turno guardado',
            n.emp,
          );
          close();
        }}
        extra={
          item.id && (
            <>
              <button
                type="button"
                onClick={() =>
                  setItem({ ...item, date: add(item.date, 1), id: '' })
                }
              >
                Duplicar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm('¿Eliminar este turno?')) {
                    update(
                      (a) => {
                        a.shifts = a.shifts.filter((v) => v.id !== item.id);
                        dirty(a, [item.date]);
                      },
                      'Turno eliminado',
                      item.emp,
                    );
                    close();
                  }
                }}
              >
                Eliminar
              </button>
            </>
          )
        }
      />
    </Modal>
  );
}
const icons = [Sun, Sunset, Moon, Split, Clock3, Palmtree, Clock3, Clock3];
export function ShiftChip({ shift }: { shift: Shift }) {
  const i = kinds.indexOf(shift.kind),
    Icon = icons[i] || Clock3;
  return (
    <span className={'shiftChip shift' + i}>
      <b>{work(shift) ? shift.start + ' – ' + shift.end : shift.kind}</b>
      {work(shift) && (
        <small>
          <Icon size={11} />
          {shift.kind}
        </small>
      )}
    </span>
  );
}
export function Grid({
  s,
  w,
  employees,
  onEdit,
  preview = false,
}: {
  s: State;
  w: string;
  employees: Employee[];
  onEdit: (v: Shift) => void;
  preview?: boolean;
}) {
  const days = weekDays(w),
    ids = employees.map((e) => e.id);
  const shifts = s.shifts.filter(
    (v) => inWeek(v.date, w) && (ids.includes(v.emp) || (!v.emp && !preview)),
  );
  const total = (arr: Shift[]) =>
    num(arr.reduce((n, v) => n + duration(v), 0)) + ' h';
  const rows: { id: string; name: string; e?: Employee }[] = employees.map(
    (e) => ({ id: e.id, name: e.name, e }),
  );
  if (!preview) rows.push({ id: '', name: 'Sin asignar' });
  return (
    <div className="gridScroll">
      <table className="rota">
        <thead>
          <tr>
            <th>Empleado</th>
            {days.map((d) => (
              <th key={d} className={d === today() ? 'current' : ''}>
                {fmt(d, { weekday: 'short' })} <b>{Number(d.slice(-2))}</b>
              </th>
            ))}
            {!preview && <th>Total</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, name, e }) => (
            <tr key={id}>
              <td>{e ? <Person e={e} /> : name}</td>
              {days.map((d) => {
                const found = shifts.filter(
                  (v) => v.emp === id && v.date === d,
                );
                return (
                  <td key={d}>
                    {found.length ? (
                      found.map((v) => (
                        <button
                          key={v.id}
                          className="cell"
                          aria-label={'Editar ' + name + ' ' + d + ' ' + v.kind}
                          onClick={() => onEdit(v)}
                        >
                          <ShiftChip shift={v} />
                        </button>
                      ))
                    ) : (
                      <button
                        className="cell addCell"
                        aria-label={'Crear turno ' + name + ' ' + d}
                        onClick={() => onEdit(blank(d, id))}
                      >
                        <Plus size={13} />
                      </button>
                    )}
                  </td>
                );
              })}
              {!preview && <td>{total(shifts.filter((v) => v.emp === id))}</td>}
            </tr>
          ))}
        </tbody>
        {!preview && (
          <tfoot>
            <tr>
              <th>Total</th>
              {days.map((d) => (
                <th key={d}>{total(shifts.filter((v) => v.date === d))}</th>
              ))}
              <th>{total(shifts)}</th>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
export function Schedule() {
  const { s, update, toast } = useDemo(),
    [w, setW] = useState(monday(today())),
    [mode, M] = useState('Semanal'),
    [q, Q] = useState(''),
    [dep, D] = useState(''),
    [job, J] = useState(''),
    [emp, E] = useState(''),
    [edit, F] = useState<Shift | null>(null),
    [tpl, T] = useState(false);
  const es = s.employees.filter(
    (e) =>
      e.active &&
      (!dep || e.dep === dep) &&
      (!job || e.job === job) &&
      (!emp || e.id === emp) &&
      e.name.toLowerCase().includes(q.toLowerCase()),
  );
  const week = monday(w),
    first = w.slice(0, 7) + '-01',
    monthStart = monday(first),
    weekMode = mode === 'Semanal';
  const jump = (n: number) => {
    if (weekMode) setW(add(week, n * 7));
    else {
      const d = new Date(first + 'T12:00:00');
      d.setMonth(d.getMonth() + n);
      setW(dateKey(d));
    }
  };
  return (
    <>
      <Title
        title="Cuadrante de turnos"
        sub="Organiza los horarios y publica la planificación del equipo."
      >
        <button className="primary" onClick={() => F(blank(w))}>
          <Plus />
          Crear turno
        </button>
      </Title>
      <section className="panel">
        <div className="toolbar">
          <div className="actions">
            <CalendarDays />
            <strong>
              {weekMode
                ? fmt(week) + ' – ' + fmt(add(week, 6))
                : fmt(w, { month: 'long', year: 'numeric' })}
            </strong>
            <button aria-label="Anterior" onClick={() => jump(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="Siguiente" onClick={() => jump(1)}>
              <ChevronRight />
            </button>
            <button onClick={() => setW(today())}>Hoy</button>
          </div>
          <div className="seg">
            {['Semanal', 'Mensual'].map((x) => (
              <button
                key={x}
                className={mode === x ? 'selected' : ''}
                onClick={() => M(x)}
              >
                {x}
              </button>
            ))}
          </div>
        </div>
        <div className="toolbar filters">
          <SearchBox value={q} set={Q} />
          <Select
            value={dep}
            set={D}
            options={s.departments.map((x) => x.name)}
            label="Departamento"
          />
          <Select
            value={job}
            set={J}
            options={[...new Set(s.employees.map((e) => e.job))]}
            label="Puesto"
          />
          <Select
            value={emp}
            set={E}
            options={s.employees.map((e) => [e.id, e.name])}
            label="Empleado"
          />
        </div>
        {weekMode ? (
          <Grid s={s} w={week} employees={es} onEdit={F} />
        ) : (
          <div className="month">
            {Array.from({ length: 42 }, (_, i) => add(monthStart, i)).map(
              (d) => (
                <button
                  key={d}
                  className={d === today() ? 'current' : ''}
                  onClick={() => {
                    setW(d);
                    M('Semanal');
                  }}
                >
                  <b>{fmt(d, { weekday: 'short', day: 'numeric' })}</b>
                  <small>
                    {
                      s.shifts.filter(
                        (v) =>
                          v.date === d &&
                          es.some((e) => v.emp === e.id) &&
                          work(v),
                      ).length
                    }{' '}
                    turnos
                  </small>
                </button>
              ),
            )}
          </div>
        )}
        {!es.length && <Empty />}
        <div className="toolbar">
          <Tag>{s.published.includes(week) ? 'Publicado' : 'Borrador'}</Tag>
          <div className="actions">
            <button
              onClick={() => {
                const prev = s.shifts.filter((v) =>
                  inWeek(v.date, add(week, -7)),
                );
                if (!prev.length) {
                  toast('La semana anterior está vacía');
                  return;
                }
                if (
                  confirm(
                    '¿Sustituir los turnos de esta semana por los de la anterior?',
                  )
                )
                  update((a) => {
                    a.shifts = a.shifts
                      .filter((v) => !inWeek(v.date, week))
                      .concat(
                        prev.map((v) => ({
                          ...v,
                          id: uid(),
                          date: add(v.date, 7),
                        })),
                      );
                    dirty(a, [week]);
                  }, 'Semana copiada en borrador');
              }}
            >
              <Copy />
              Copiar semana anterior
            </button>
            <button onClick={() => T(true)}>
              <Layers3 />
              Plantillas
            </button>
            <button
              onClick={() =>
                csv('cuadrante-' + week, [
                  ['Empleado', 'Fecha', 'Turno', 'Inicio', 'Fin', 'Horas'],
                  ...s.shifts
                    .filter(
                      (v) =>
                        inWeek(v.date, week) &&
                        (!v.emp || es.some((e) => e.id === v.emp)),
                    )
                    .map((v) => [
                      empName(s, v.emp),
                      v.date,
                      v.kind,
                      v.start,
                      v.end,
                      duration(v),
                    ]),
                ])
              }
            >
              <Download />
              Exportar
            </button>
            <button
              disabled={s.published.includes(week)}
              onClick={() =>
                update((a) => a.published.push(week), 'Cuadrante publicado', '')
              }
            >
              <Send />
              Publicar semana
            </button>
          </div>
        </div>
      </section>
      {edit && <ShiftEditor shift={edit} close={() => F(null)} />}
      {tpl && (
        <Modal title="Plantillas de turno" close={() => T(false)}>
          {['Mañana', 'Tarde', 'Noche'].map((k, i) => (
            <button
              className="line"
              key={k}
              onClick={() => {
                T(false);
                F({
                  ...blank(w),
                  kind: k,
                  start: ['07:00', '15:00', '23:00'][i],
                  end: ['15:00', '23:00', '07:00'][i],
                });
              }}
            >
              {k}
              <span>8 horas</span>
            </button>
          ))}
        </Modal>
      )}
    </>
  );
}
