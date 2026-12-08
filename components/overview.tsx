'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  Plus,
  UserPlus,
  Download,
  CalendarDays,
  Clock3,
} from 'lucide-react';
import { useDemo } from '@/lib/repository';
import {
  today,
  monday,
  add,
  inWeek,
  fmt,
  num,
  duration,
  punchHours,
  work,
  empName,
  dateKey,
  csv,
  State,
  employeeShifts,
} from '@/lib/model';
import { Title, Stats, Table, Person, Tag, Empty } from './ui';
import { blank, ShiftEditor, ShiftChip } from './schedule';
import { EmployeeForm } from './team';
import { balance } from './operations';
function Bars({ items }: { items: [string, number][] }) {
  const max = Math.max(1, ...items.map((x) => x[1]));
  return (
    <div className="bars">
      {items.map(([l, v], i) => (
        <div key={l}>
          <span>{l}</span>
          <div>
            <i
              style={{
                width: (100 * v) / max + '%',
                background: [
                  '#c81e2b',
                  '#ec9651',
                  '#547d76',
                  '#8c81b3',
                  '#9eafbf',
                ][i % 5],
              }}
            />
          </div>
          <b>{num(v)} h</b>
        </div>
      ))}
    </div>
  );
}
function group(s: State, from: string, to: string) {
  return s.employees.map((e) => {
    const planned = s.shifts
      .filter((x) => x.emp === e.id && x.date >= from && x.date <= to)
      .reduce((n, x) => n + duration(x), 0);
    const actual = s.punches
      .filter(
        (p) =>
          p.emp === e.id &&
          dateKey(new Date(p.start)) >= from &&
          dateKey(new Date(p.start)) <= to,
      )
      .reduce((n, p) => n + punchHours(p), 0);
    return { e, planned, actual };
  });
}
export function Dashboard({ personal }: { personal?: string }) {
  const { s } = useDemo(),
    [quick, Q] = useState(''),
    d = today(),
    w = monday(d),
    employee = s.employees.find((e) => e.id === personal),
    shown = personal ? employeeShifts(s) : s.shifts,
    data = group({ ...s, shifts: shown }, w, add(w, 6)).filter(
      (r) => !personal || r.e.id === personal,
    ),
    shifts = shown
      .filter((x) => work(x) && (!personal || x.emp === personal))
      .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)),
    up = shifts.filter(
      (x) => new Date(x.date + 'T' + x.start).getTime() >= Date.now(),
    ),
    todayList = shifts.filter((x) => x.date === d),
    pending = s.requests.filter((x) => x.status === 'Pendiente'),
    week = shifts.filter((x) => inWeek(x.date, w));
  return (
    <>
      <Title
        title={'Hola, ' + (employee?.name || s.admin).split(' ')[0]}
        sub={
          personal
            ? 'Este es tu resumen de jornada.'
            : 'Así está tu equipo hoy en ' + s.company + '.'
        }
      >
        {personal ? (
          <Link className="btn primary" href="/empleado/fichar">
            <Clock3 />
            Fichar
          </Link>
        ) : (
          <>
            <button onClick={() => Q('employee')}>
              <UserPlus />
              Añadir empleado
            </button>
            <button className="primary" onClick={() => Q('shift')}>
              <Plus />
              Crear turno
            </button>
          </>
        )}
      </Title>
      <Stats
        items={
          personal
            ? [
                [
                  'Horas planificadas',
                  num(data.reduce((n, x) => n + x.planned, 0)) + ' h',
                ],
                [
                  'Horas trabajadas',
                  num(data.reduce((n, x) => n + x.actual, 0)) + ' h',
                ],
                [
                  'Vacaciones disponibles',
                  balance(s, personal).available + ' días',
                ],
              ]
            : [
                [
                  'Empleados activos',
                  s.employees.filter((e) => e.active).length,
                ],
                [
                  'Trabajan hoy',
                  new Set(todayList.map((x) => x.emp).filter(Boolean)).size,
                ],
                ['Turnos esta semana', week.length],
                [
                  'Horas planificadas',
                  num(week.reduce((n, x) => n + duration(x), 0)) + ' h',
                ],
              ]
        }
      />
      {personal && (
        <section className="panel pad">
          <h2>Horario de hoy</h2>
          {todayList.length ? (
            todayList.map((x) => (
              <p key={x.id}>
                {x.start} – {x.end} · {x.kind}
              </p>
            ))
          ) : (
            <p>Día sin turno programado.</p>
          )}
        </section>
      )}
      <div className="overviewGrid">
        <section className="panel">
          <div className="toolbar">
            <h2>Próximos turnos</h2>
            <Link href={personal ? '/empleado/horario' : '/panel/cuadrante'}>
              Ver horario <ArrowRight />
            </Link>
          </div>
          <Table
            cols={['Empleado', 'Fecha', 'Turno']}
            rows={up
              .slice(0, 5)
              .map((x) => [
                empName(s, x.emp),
                fmt(x.date),
                <ShiftChip shift={x} key="s" />,
              ])}
          />
        </section>
        <section className="panel pad">
          <h2>
            {personal ? 'Últimas notificaciones' : 'Horas por departamento'}
          </h2>
          {personal ? (
            s.notices
              .filter((n) => !n.emp || n.emp === personal)
              .slice(0, 4)
              .map((n) => <p key={n.id}>{n.title}</p>)
          ) : (
            <Bars
              items={s.departments.map((dep) => [
                dep.name,
                data
                  .filter((x) => x.e.dep === dep.name)
                  .reduce((n, x) => n + x.planned, 0),
              ])}
            />
          )}
        </section>
      </div>
      {!personal && (
        <>
          <Stats
            items={[
              [
                'Horas trabajadas esta semana',
                num(data.reduce((n, x) => n + x.actual, 0)) + ' h',
              ],
              ['Solicitudes pendientes', pending.length],
            ]}
          />
          <div className="overviewGrid">
            <section className="panel pad">
              <h2>Ausencias previstas</h2>
              {s.requests
                .filter(
                  (x) =>
                    x.status === 'Aprobada' &&
                    x.end >= d &&
                    ['Vacaciones', 'Ausencia', 'Baja', 'Día libre'].includes(
                      x.kind,
                    ),
                )
                .map((x) => (
                  <p key={x.id}>
                    {empName(s, x.emp)} · {x.kind} · {fmt(x.date)}
                  </p>
                ))}
            </section>
            <section className="panel pad">
              <h2>Actividad reciente</h2>
              {s.log.slice(0, 4).map((v, i) => (
                <p key={i}>{v}</p>
              ))}
            </section>
          </div>
        </>
      )}
      {quick === 'employee' && <EmployeeForm close={() => Q('')} />}
      {quick === 'shift' && (
        <ShiftEditor shift={blank(d)} close={() => Q('')} />
      )}
    </>
  );
}
export function Reports() {
  const { s } = useDemo(),
    [period, P] = useState('Semana actual');
  const d = today(),
    w = monday(d),
    from =
      period === 'Semana anterior'
        ? add(w, -7)
        : period === 'Últimos 30 días'
          ? add(d, -29)
          : w,
    to =
      period === 'Semana anterior'
        ? add(w, -1)
        : period === 'Últimos 30 días'
          ? d
          : add(w, 6),
    list = group(s, from, to),
    planned = list.reduce((n, r) => n + r.planned, 0),
    actual = list.reduce((n, r) => n + r.actual, 0);
  const cols = [
      'Empleado',
      'Departamento',
      'Planificadas',
      'Trabajadas',
      'Extra estimadas',
    ],
    rows = list.map((r) => [
      r.e.name,
      r.e.dep,
      num(r.planned),
      num(r.actual),
      num(Math.max(0, r.actual - r.planned)),
    ]);
  return (
    <>
      <Title
        title="Informes"
        sub="Planificación y actividad del equipo por periodo."
      >
        <select
          value={period}
          aria-label="Periodo"
          onChange={(e) => P(e.target.value)}
        >
          {['Semana actual', 'Semana anterior', 'Últimos 30 días'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <button onClick={() => csv('informe-' + from, [cols, ...rows])}>
          <Download />
          Exportar CSV
        </button>
      </Title>
      <Stats
        items={[
          ['Horas planificadas', num(planned) + ' h'],
          ['Horas trabajadas', num(actual) + ' h'],
          [
            'Extra estimadas',
            num(
              list.reduce((n, r) => n + Math.max(0, r.actual - r.planned), 0),
            ) + ' h',
          ],
          [
            'Días de ausencia',
            s.shifts.filter(
              (x) =>
                ['Ausencia', 'Baja', 'Vacaciones'].includes(x.kind) &&
                x.date >= from &&
                x.date <= to,
            ).length,
          ],
        ]}
      />
      <div className="overviewGrid">
        <section className="panel pad">
          <h2>Carga por departamento</h2>
          <Bars
            items={s.departments.map((dep) => [
              dep.name,
              list
                .filter((x) => x.e.dep === dep.name)
                .reduce((n, x) => n + x.planned, 0),
            ])}
          />
        </section>
        <section className="panel pad">
          <h2>Evolución de horas trabajadas</h2>
          <Bars
            items={Array.from(
              { length: period === 'Últimos 30 días' ? 5 : 7 },
              (_, i) => {
                const a = add(from, i * (period === 'Últimos 30 días' ? 7 : 1)),
                  b =
                    period === 'Últimos 30 días'
                      ? add(a, 6) < to
                        ? add(a, 6)
                        : to
                      : a;
                return [
                  fmt(a),
                  group(s, a, b).reduce((n, x) => n + x.actual, 0),
                ];
              },
            )}
          />
        </section>
      </div>
      <section className="panel pad">
        <h2>Planificación frente a trabajo efectivo</h2>
        <Bars
          items={[
            ['Planificadas', planned],
            ['Trabajadas', actual],
          ]}
        />
      </section>
      <h2>Horas por empleado</h2>
      <Table cols={cols} rows={rows} />
    </>
  );
}
export function PersonalCalendar() {
  const { s } = useDemo(),
    [w, W] = useState(monday(today()));
  const list = employeeShifts(s)
    .filter((x) => x.emp === 'e0' && inWeek(x.date, w))
    .sort((a, b) => a.date.localeCompare(b.date));
  return (
    <>
      <Title title="Mi horario" sub={fmt(w) + ' – ' + fmt(add(w, 6))}>
        <button onClick={() => W(add(w, -7))}>Anterior</button>
        <button onClick={() => W(monday(today()))}>Hoy</button>
        <button onClick={() => W(add(w, 7))}>Siguiente</button>
      </Title>
      <section className="panel pad">
        <Tag>
          {s.published.includes(w) || s.snapshots?.[w]
            ? 'Publicado'
            : 'Pendiente de publicación'}
        </Tag>
        {list.map((x) => (
          <div className="line" key={x.id}>
            <span>
              <CalendarDays />{' '}
              {fmt(x.date, { weekday: 'long', day: 'numeric', month: 'short' })}
            </span>
            <ShiftChip shift={x} />
          </div>
        ))}
        {!list.length && <Empty />}
      </section>
    </>
  );
}
