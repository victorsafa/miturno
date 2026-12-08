'use client';
import { useEffect, useState } from 'react';
import {
  Plus,
  Check,
  X,
  LogIn,
  Pause,
  Play,
  LogOut,
  FileText,
  Eye,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { overlap } from '@/lib/validation';
import { useDemo } from '@/lib/repository';
import {
  State,
  RequestItem,
  reqTypes,
  today,
  uid,
  fmt,
  add,
  monday,
  dateKey,
  duration,
  punchHours,
  empName,
  num,
  work,
} from '@/lib/model';
import { Title, Table, Stats, Modal, Form, Tag, Select, Empty } from './ui';
export const dayCount = (r: RequestItem) =>
  Math.round((Date.parse(r.end) - Date.parse(r.date)) / 86400000) + 1;
export function balance(s: State, emp: string) {
  const list = s.requests.filter(
      (r) => r.emp === emp && r.kind === 'Vacaciones',
    ),
    used = list
      .filter((r) => r.status === 'Aprobada')
      .reduce((n, r) => n + dayCount(r), 0),
    pending = list
      .filter((r) => r.status === 'Pendiente')
      .reduce((n, r) => n + dayCount(r), 0);
  const consumed = list
    .filter((r) => r.status === 'Aprobada' && r.date <= today())
    .reduce(
      (n, r) => n + dayCount({ ...r, end: r.end < today() ? r.end : today() }),
      0,
    );
  return {
    used,
    consumed,
    pending,
    available: (s.employees.find((e) => e.id === emp)?.balance || 0) - used,
  };
}
function recordAbsence(s: State, r: RequestItem) {
  if (!['Vacaciones', 'Día libre', 'Ausencia', 'Baja'].includes(r.kind)) return;
  s.shifts = s.shifts.filter(
    (x) => !(x.emp === r.emp && x.date >= r.date && x.date <= r.end),
  );
  for (let d = r.date; d <= r.end; d = add(d, 1))
    s.shifts.push({
      id: uid(),
      date: d,
      emp: r.emp,
      kind: r.kind === 'Día libre' ? 'Libre' : r.kind,
      start: '00:00',
      end: '00:00',
      rest: 0,
      note: r.note,
    });
}
export function RequestForm({
  personal,
  absence = false,
  close,
}: {
  personal?: string;
  absence?: boolean;
  close: () => void;
}) {
  const { s, update } = useDemo();
  return (
    <Modal
      title={absence ? 'Registrar ausencia' : 'Nueva solicitud'}
      close={close}
    >
      <Form
        label={absence ? 'Registrar ausencia' : 'Enviar solicitud'}
        fields={[
          ...(personal
            ? []
            : [
                {
                  key: 'emp',
                  label: 'Empleado',
                  options: s.employees
                    .filter((e) => e.active)
                    .map((e) => [e.id, e.name] as [string, string]),
                },
              ]),
          {
            key: 'kind',
            label: 'Tipo',
            options: absence
              ? ['Vacaciones', 'Ausencia', 'Baja', 'Día libre']
              : reqTypes,
          },
          { key: 'date', label: 'Fecha inicial', type: 'date', value: today() },
          { key: 'end', label: 'Fecha final', type: 'date', value: today() },
          ...(absence
            ? []
            : [
                {
                  key: 'peer',
                  label: 'Compañero para el intercambio',
                  when: ['kind', 'Intercambio de turno'] as [string, string],
                  optional: true,
                  options: [
                    ['', 'Sin intercambio'] as [string, string],
                    ...s.employees
                      .filter((e) => e.active && e.id !== personal)
                      .map((e) => [e.id, e.name] as [string, string]),
                  ],
                },
              ]),
          {
            key: 'start',
            label: 'Nuevo inicio',
            type: 'time',
            value: '08:00',
            when: ['kind', 'Cambio de turno'],
          },
          {
            key: 'finish',
            label: 'Nuevo fin',
            type: 'time',
            value: '16:00',
            when: ['kind', 'Cambio de turno'],
          },
          {
            key: 'note',
            label: 'Detalles de la solicitud',
            type: 'textarea',
            optional: true,
          },
        ]}
        submit={(v) => {
          const r: RequestItem = {
            id: uid(),
            emp: personal || v.emp,
            kind: v.kind,
            date: v.date,
            end: v.end,
            peer: v.peer,
            start: v.start,
            finish: v.finish,
            note: v.note,
            status: absence ? 'Aprobada' : 'Pendiente',
          };
          if (v.end < v.date || dayCount(r) > 366)
            return 'Selecciona un intervalo entre 1 y 366 días.';
          if (
            ['Cambio de turno', 'Intercambio de turno'].includes(r.kind) &&
            r.date !== r.end
          )
            return 'Para cambiar un turno selecciona un solo día.';
          if (r.kind === 'Cambio de turno' && v.start === v.finish)
            return 'Comprueba las horas del turno.';
          if (
            r.kind === 'Intercambio de turno' &&
            (!r.peer || r.emp === r.peer)
          )
            return 'Selecciona otro compañero para el intercambio.';
          if (
            r.kind === 'Vacaciones' &&
            dayCount(r) > balance(s, r.emp).available
          )
            return 'El saldo es insuficiente.';
          if (
            s.requests.some(
              (x) =>
                x.emp === r.emp &&
                x.kind === r.kind &&
                x.status !== 'Rechazada' &&
                x.date <= r.end &&
                x.end >= r.date,
            )
          )
            return 'Ya existe una solicitud en estas fechas.';
          update(
            (a) => {
              a.requests.unshift(r);
              if (absence) recordAbsence(a, r);
            },
            absence ? 'Ausencia registrada' : 'Solicitud recibida',
            absence ? r.emp : 'admin',
          );
          close();
        }}
      />
    </Modal>
  );
}
export function Requests({ personal }: { personal?: string }) {
  const { s, update, toast } = useDemo(),
    [open, O] = useState(false),
    [filter, F] = useState('');
  function decide(r: RequestItem, state: string) {
    if (
      state === 'Aprobada' &&
      r.kind === 'Vacaciones' &&
      balance(s, r.emp).available < dayCount(r)
    ) {
      toast('Saldo de vacaciones insuficiente');
      return;
    }
    const changed = s.shifts.filter(
      (x) => work(x) && x.date === r.date && x.emp === r.emp,
    );
    const peer = s.shifts.filter(
      (x) => work(x) && x.date === r.date && x.emp === r.peer,
    );
    let replacements: State['shifts'] = [];
    if (
      state === 'Aprobada' &&
      ['Cambio de turno', 'Intercambio de turno'].includes(r.kind)
    ) {
      if (
        changed.length !== 1 ||
        (r.kind === 'Intercambio de turno' && peer.length !== 1)
      ) {
        toast(
          'Se requiere un turno asignado por persona en esa fecha. Revisa el cuadrante.',
        );
        return;
      }
      replacements =
        r.kind === 'Intercambio de turno'
          ? [
              { ...changed[0], emp: r.peer! },
              { ...peer[0], emp: r.emp },
            ]
          : [{ ...changed[0], start: r.start!, end: r.finish! }];
      const rest = s.shifts.filter(
        (x) => !replacements.some((y) => y.id === x.id),
      );
      if (replacements.some((x) => !duration(x) || overlap(x, rest))) {
        toast('El cambio entra en conflicto con el cuadrante.');
        return;
      }
    }
    update(
      (a) => {
        if (replacements.length) {
          a.shifts = a.shifts.map(
            (x) => replacements.find((y) => y.id === x.id) || x,
          );
        }
        a.requests.find((x) => x.id === r.id)!.status = state;
        if (state === 'Aprobada') recordAbsence(a, r);
      },
      'Solicitud ' + state.toLowerCase(),
      r.emp,
    );
  }
  return (
    <>
      <Title
        title={personal ? 'Mis solicitudes' : 'Solicitudes'}
        sub="Consulta el estado de las peticiones del equipo."
      >
        <button className="primary" onClick={() => O(true)}>
          <Plus />
          Nueva solicitud
        </button>
      </Title>
      <section className="panel">
        <div className="toolbar">
          <Select
            value={filter}
            set={F}
            options={['Pendiente', 'Aprobada', 'Rechazada']}
            label="Todos los estados"
          />
        </div>
        <Table
          cols={[
            'Empleado',
            'Solicitud',
            'Fechas',
            'Detalles',
            'Estado',
            ...(personal ? [] : ['Acciones']),
          ]}
          rows={s.requests
            .filter(
              (r) =>
                (!personal || r.emp === personal) &&
                (!filter || r.status === filter),
            )
            .map((r) => [
              empName(s, r.emp),
              r.kind,
              fmt(r.date) + ' – ' + fmt(r.end),
              [
                r.note,
                r.start ? r.start + ' – ' + r.finish : '',
                r.peer ? empName(s, r.peer) : '',
              ]
                .filter(Boolean)
                .join(' · '),
              <Tag key="status">{r.status}</Tag>,
              ...(personal
                ? []
                : [
                    r.status === 'Pendiente' ? (
                      <div className="actions" key="actions">
                        <button
                          aria-label="Aprobar"
                          onClick={() => decide(r, 'Aprobada')}
                        >
                          <Check />
                        </button>
                        <button
                          aria-label="Rechazar"
                          onClick={() => decide(r, 'Rechazada')}
                        >
                          <X />
                        </button>
                      </div>
                    ) : (
                      'Resuelta'
                    ),
                  ]),
            ])}
        />
      </section>
      {open && <RequestForm personal={personal} close={() => O(false)} />}
    </>
  );
}
export function Absences() {
  const { s } = useDemo(),
    [emp, E] = useState(s.employees[0].id),
    [open, O] = useState(false),
    [month, M] = useState(today().slice(0, 7) + '-01');
  const b = balance(s, emp),
    list = s.requests.filter(
      (r) =>
        r.status === 'Aprobada' &&
        ['Vacaciones', 'Ausencia', 'Baja', 'Día libre'].includes(r.kind),
    );
  function jump(n: number) {
    const d = new Date(month + 'T12:00:00');
    d.setMonth(d.getMonth() + n);
    M(dateKey(d));
  }
  return (
    <>
      <Title
        title="Vacaciones y ausencias"
        sub="Consulta los saldos individuales y las coincidencias del equipo."
      >
        <button className="primary" onClick={() => O(true)}>
          <Plus />
          Registrar ausencia
        </button>
      </Title>
      <Select
        value={emp}
        set={(v) => E(v || s.employees[0].id)}
        options={s.employees.map((e) => [e.id, e.name])}
        label="Saldo por empleado"
      />
      <Stats
        items={[
          ['Días disponibles', b.available],
          ['Días consumidos', b.consumed],
          ['Días reservados', b.used - b.consumed],
          ['Días pendientes', b.pending],
        ]}
      />
      <section className="panel">
        <div className="toolbar">
          <h3>{fmt(month, { month: 'long', year: 'numeric' })}</h3>
          <div className="actions">
            <button aria-label="Mes anterior" onClick={() => jump(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="Mes siguiente" onClick={() => jump(1)}>
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="month">
          {Array.from({ length: 42 }, (_, i) => add(monday(month), i)).map(
            (d) => {
              const events = list.filter((r) => r.date <= d && r.end >= d);
              return (
                <div key={d} className={d === today() ? 'current' : ''}>
                  <b>{fmt(d, { weekday: 'short', day: 'numeric' })}</b>
                  {events.map((r) => (
                    <small key={r.id}>{empName(s, r.emp)}</small>
                  ))}
                  {events.length > 1 && <em>Coincidencia</em>}
                </div>
              );
            },
          )}
        </div>
      </section>
      <h2>Próximas ausencias</h2>
      <Table
        cols={['Empleado', 'Tipo', 'Inicio', 'Fin']}
        rows={list
          .filter((r) => r.end >= today())
          .map((r) => [empName(s, r.emp), r.kind, fmt(r.date), fmt(r.end)])}
      />
      {open && <RequestForm absence close={() => O(false)} />}
    </>
  );
}
export function ClockView({ personal }: { personal?: string }) {
  const { s, update } = useDemo(),
    [emp, E] = useState(personal || s.employees[0].id),
    [date, D] = useState(''),
    [now, N] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => N(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const open = s.punches.find((p) => p.emp === emp && !p.end),
    sec = open ? Math.floor(punchHours(open, now) * 3600) : 0;
  function act(action: string) {
    const ts = Date.now();
    update(
      (a) => {
        const p = a.punches.find((x) => x.emp === emp && !x.end);
        if (!p && action === 'entrada')
          a.punches.unshift({
            id: uid(),
            emp,
            start: ts,
            end: 0,
            rest: 0,
            breakStart: 0,
          });
        if (p) {
          if (action === 'descanso') p.breakStart = ts;
          else {
            if (p.breakStart) p.rest += ts - p.breakStart;
            p.breakStart = 0;
            if (action === 'salida') p.end = ts;
          }
        }
      },
      'Fichaje de ' + action + ' registrado',
      emp,
    );
  }
  return (
    <>
      <Title
        title={personal ? 'Mi fichaje' : 'Control horario'}
        sub="Registro de jornada de demostración."
      />
      <div className="panel pad">
        {!personal && (
          <Select
            label="Empleado"
            value={emp}
            set={(v) => E(v || s.employees[0].id)}
            options={s.employees
              .filter((e) => e.active)
              .map((e) => [e.id, e.name])}
          />
        )}
        <div className="clockBox">
          <small>
            {open
              ? open.breakStart
                ? 'En descanso'
                : 'Jornada en curso'
              : 'Fuera de jornada'}
          </small>
          <strong>
            {[Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60]
              .map((n) => String(n).padStart(2, '0'))
              .join(':')}
          </strong>
          <div className="actions">
            {open ? (
              <>
                <button
                  onClick={() =>
                    act(open.breakStart ? 'reanudación' : 'descanso')
                  }
                >
                  {open.breakStart ? <Play /> : <Pause />}
                  {open.breakStart ? 'Finalizar descanso' : 'Iniciar descanso'}
                </button>
                <button className="primary" onClick={() => act('salida')}>
                  <LogOut />
                  Fichar salida
                </button>
              </>
            ) : (
              <button className="primary" onClick={() => act('entrada')}>
                <LogIn />
                Fichar entrada
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="title">
        <h2>Historial de fichajes</h2>
        <input
          aria-label="Filtrar por fecha"
          type="date"
          value={date}
          onChange={(e) => D(e.target.value)}
        />
      </div>
      <Table
        cols={[
          'Fecha',
          'Entrada',
          'Salida',
          'Descanso',
          'Trabajadas',
          'Planificadas',
          'Diferencia',
          'Incidencia',
        ]}
        rows={s.punches
          .filter(
            (p) =>
              p.emp === emp && (!date || dateKey(new Date(p.start)) === date),
          )
          .sort((a, b) => b.start - a.start)
          .map((p) => {
            const day = dateKey(new Date(p.start)),
              planned = s.shifts
                .filter((x) => x.date === day && x.emp === emp)
                .reduce((n, x) => n + duration(x), 0),
              h = punchHours(p, now);
            const time = (t: number) =>
              new Date(t).toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: s.zone,
              });
            return [
              fmt(day),
              time(p.start),
              p.end ? time(p.end) : 'En curso',
              Math.round(p.rest / 60000) + ' min',
              num(h) + ' h',
              num(planned) + ' h',
              num(h - planned) + ' h',
              p.end && Math.abs(h - planned) > 0.1 ? 'Revisar' : '—',
            ];
          })}
      />
    </>
  );
}
export function Documents({ personal }: { personal?: string }) {
  const { s, update } = useDemo(),
    [view, V] = useState(''),
    [create, C] = useState(false),
    [cat, K] = useState('');
  const doc = s.docs.find((d) => d.id === view),
    cats = [
      'Nóminas',
      'Contratos',
      'Documentos laborales',
      'Comunicados internos',
    ];
  return (
    <>
      <Title
        title={personal ? 'Mis documentos' : 'Documentos'}
        sub="Archivo laboral y comunicados de demostración."
      >
        {!personal && (
          <button className="primary" onClick={() => C(true)}>
            <Plus />
            Añadir documento
          </button>
        )}
      </Title>
      <section className="panel">
        <div className="toolbar">
          <Select
            value={cat}
            set={K}
            options={cats}
            label="Todas las categorías"
          />
        </div>
        <Table
          cols={[
            'Documento',
            'Categoría',
            'Destinatario',
            'Fecha',
            'Estado',
            'Ver',
          ]}
          rows={s.docs
            .filter(
              (x) =>
                (!cat || x.category === cat) &&
                (!personal || !x.emp || x.emp === personal),
            )
            .map((x) => [
              x.name,
              x.category,
              x.emp ? empName(s, x.emp) : 'Todo el equipo',
              fmt(x.date),
              <Tag key="d">Disponible</Tag>,
              <button
                key="v"
                aria-label={'Ver ' + x.name}
                onClick={() => V(x.id)}
              >
                <Eye />
              </button>,
            ])}
        />
      </section>
      {doc && (
        <Modal title={doc.name} close={() => V('')}>
          <div className="docPreview">
            <FileText />
            <h3>{s.company}</h3>
            <p>
              {doc.category} · {fmt(doc.date)}
            </p>
            <hr />
            <p>
              Documento ficticio de muestra para{' '}
              {doc.emp ? empName(s, doc.emp) : 'todo el equipo'}.
            </p>
            <small>Sin validez laboral ni económica.</small>
          </div>
        </Modal>
      )}
      {create && (
        <Modal title="Incorporar documento ficticio" close={() => C(false)}>
          <Form
            fields={[
              { key: 'name', label: 'Nombre del documento' },
              { key: 'cat', label: 'Categoría', options: cats },
              {
                key: 'emp',
                label: 'Destinatario',
                optional: true,
                options: [
                  ['', 'Todo el equipo'],
                  ...s.employees.map((e) => [e.id, e.name] as [string, string]),
                ],
              },
            ]}
            submit={(v) => {
              update(
                (a) =>
                  a.docs.unshift({
                    id: uid(),
                    name: v.name,
                    category: v.cat,
                    emp: v.emp,
                    date: today(),
                  }),
                'Nuevo documento',
                v.emp,
              );
              C(false);
            }}
          />
        </Modal>
      )}
    </>
  );
}
export function Notices({ personal }: { personal?: string }) {
  const { s, update } = useDemo();
  const list = s.notices.filter(
    (x) => !personal || !x.emp || x.emp === personal,
  );
  return (
    <>
      <Title
        title="Notificaciones"
        sub="Publicaciones, solicitudes y novedades."
      >
        <button
          onClick={() =>
            update(
              (a) =>
                a.notices
                  .filter((x) => list.some((v) => v.id === x.id))
                  .forEach((x) => (x.read = true)),
              'Notificaciones marcadas como leídas',
            )
          }
        >
          <CheckCheck />
          Marcar todas como leídas
        </button>
      </Title>
      <div className="panel pad">
        {list.map((x) => (
          <div className="notice" key={x.id}>
            <span className={'noticeDot ' + (x.read ? 'read' : '')} />
            <div>
              <h3>{x.title}</h3>
              <p>{x.detail}</p>
              <small>{fmt(x.date)}</small>
            </div>
            {!x.read && (
              <button
                onClick={() =>
                  update((a) => {
                    a.notices.find((n) => n.id === x.id)!.read = true;
                  }, 'Marcada como leída')
                }
              >
                Marcar leída
              </button>
            )}
          </div>
        ))}
        {!list.length && <Empty />}
      </div>
    </>
  );
}
