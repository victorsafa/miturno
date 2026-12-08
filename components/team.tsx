'use client';
import { useState } from 'react';
import { UserPlus, Mail, PenLine, Plus } from 'lucide-react';
import { useDemo } from '@/lib/repository';
import {
  Employee,
  uid,
  num,
  empName,
  today,
  monday,
  inWeek,
  duration,
  fmt,
  punchHours,
  dateKey,
} from '@/lib/model';
import {
  Title,
  Table,
  Person,
  Form,
  Modal,
  Tag,
  Select,
  SearchBox,
} from './ui';
export function EmployeeForm({
  e,
  close,
}: {
  e?: Employee;
  close: () => void;
}) {
  const { s, update } = useDemo();
  return (
    <Modal title={e ? 'Editar empleado' : 'Añadir empleado'} close={close}>
      <Form
        fields={[
          {
            key: 'name',
            label: 'Nombre y apellidos ficticios',
            value: e?.name,
          },
          { key: 'job', label: 'Puesto', value: e?.job },
          {
            key: 'dep',
            label: 'Departamento',
            value: e?.dep,
            options: s.departments.map((x) => x.name),
          },
          {
            key: 'email',
            label: 'Correo de ejemplo',
            type: 'email',
            value: e?.email,
          },
          { key: 'phone', label: 'Teléfono ficticio', value: e?.phone },
          {
            key: 'hours',
            label: 'Horas semanales contratadas',
            type: 'number',
            min: 1,
            max: 168,
            value: e?.hours || 40,
          },
          {
            key: 'balance',
            label: 'Saldo inicial de vacaciones (días)',
            type: 'number',
            min: 0,
            max: 365,
            value: e?.balance ?? 22,
          },
          {
            key: 'status',
            label: 'Estado',
            options: ['Activo', 'Inactivo'],
            value: e?.active === false ? 'Inactivo' : 'Activo',
          },
        ]}
        submit={(v) => {
          if (
            s.employees.some(
              (x) =>
                x.email.toLowerCase() === v.email.toLowerCase() &&
                x.id !== e?.id,
            )
          )
            return 'Ese correo ya está asignado.';
          update(
            (a) => {
              const n: Employee = {
                ...e,
                id: e?.id || uid(),
                name: v.name,
                job: v.job,
                dep: v.dep,
                email: v.email,
                phone: v.phone,
                hours: +v.hours,
                balance: +v.balance,
                active: v.status === 'Activo',
              };
              a.employees = e
                ? a.employees.map((x) => (x.id === e.id ? n : x))
                : a.employees.concat(n);
            },
            e ? 'Empleado actualizado' : 'Empleado añadido',
          );
          close();
        }}
      />
    </Modal>
  );
}
export function Profile({ e }: { e: Employee }) {
  const { s } = useDemo(),
    [tab, T] = useState('Información personal');
  return (
    <>
      <div className="tabs">
        {[
          'Información personal',
          'Horario',
          'Horas trabajadas',
          'Vacaciones',
          'Documentos',
          'Historial',
        ].map((x) => (
          <button
            className={x === tab ? 'selected' : ''}
            key={x}
            onClick={() => T(x)}
          >
            {x}
          </button>
        ))}
      </div>
      {tab === 'Información personal' ? (
        <dl>
          {Object.entries({
            Nombre: e.name,
            Departamento: e.dep,
            Puesto: e.job,
            Correo: e.email,
            Teléfono: e.phone,
            Jornada: e.hours + ' h/semana',
            Estado: e.active ? 'Activo' : 'Inactivo',
          }).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ) : tab === 'Horario' ? (
        <Table
          cols={['Fecha', 'Tipo', 'Horario']}
          rows={s.shifts
            .filter((x) => x.emp === e.id && inWeek(x.date, monday(today())))
            .map((x) => [
              fmt(x.date),
              x.kind,
              duration(x) ? x.start + ' – ' + x.end : '—',
            ])}
        />
      ) : tab === 'Horas trabajadas' ? (
        <Table
          cols={['Fecha', 'Horas']}
          rows={s.punches
            .filter((x) => x.emp === e.id)
            .slice(-20)
            .reverse()
            .map((x) => [fmt(dateKey(new Date(x.start))), num(punchHours(x))])}
        />
      ) : tab === 'Documentos' ? (
        <Table
          cols={['Nombre', 'Fecha']}
          rows={s.docs
            .filter((x) => x.emp === e.id || !x.emp)
            .map((x) => [x.name, fmt(x.date)])}
        />
      ) : (
        <>
          <p>
            {tab === 'Vacaciones'
              ? 'Saldo inicial · ' + e.balance + ' días'
              : 'Movimientos del empleado'}
          </p>
          <Table
            cols={['Fecha', 'Solicitud', 'Estado']}
            rows={s.requests
              .filter(
                (x) =>
                  x.emp === e.id &&
                  (tab === 'Historial' || x.kind === 'Vacaciones'),
              )
              .map((x) => [fmt(x.date), x.kind, x.status])}
          />
        </>
      )}
    </>
  );
}
export function Employees() {
  const { s, toast } = useDemo(),
    [q, Q] = useState(''),
    [dep, D] = useState(''),
    [status, S] = useState(''),
    [form, F] = useState<Employee | 'new' | null>(null),
    [profile, P] = useState<Employee | null>(null),
    [invite, I] = useState(false),
    [link, L] = useState('');
  return (
    <>
      <Title
        title="Empleados"
        sub="Gestiona las personas y los puestos de tu equipo."
      >
        <button
          onClick={() => {
            I(true);
            L('');
          }}
        >
          <Mail />
          Invitar
        </button>
        <button className="primary" onClick={() => F('new')}>
          <UserPlus />
          Añadir empleado
        </button>
      </Title>
      <section className="panel">
        <div className="toolbar">
          <SearchBox value={q} set={Q} />
          <Select
            value={dep}
            set={D}
            options={s.departments.map((x) => x.name)}
            label="Departamento"
          />
          <Select
            value={status}
            set={S}
            options={['Activo', 'Inactivo']}
            label="Estado"
          />
        </div>
        <Table
          cols={[
            'Empleado',
            'Departamento',
            'Correo electrónico',
            'Teléfono',
            'Jornada',
            'Estado',
            'Acciones',
          ]}
          rows={s.employees
            .filter(
              (e) =>
                (!dep || e.dep === dep) &&
                e.name.toLowerCase().includes(q.toLowerCase()) &&
                (!status || e.active === (status === 'Activo')),
            )
            .map((e) => [
              <button className="plain" key="name" onClick={() => P(e)}>
                <Person e={e} />
              </button>,
              e.dep,
              e.email,
              e.phone,
              e.hours + ' h',
              <Tag key="status">{e.active ? 'Activo' : 'Inactivo'}</Tag>,
              <button
                key="edit"
                aria-label={'Editar ' + e.name}
                onClick={() => F(e)}
              >
                <PenLine />
              </button>,
            ])}
        />
      </section>
      {form && (
        <EmployeeForm
          e={form === 'new' ? undefined : form}
          close={() => F(null)}
        />
      )}
      {profile && (
        <Modal title={profile.name} close={() => P(null)}>
          <Profile e={profile} />
        </Modal>
      )}
      {invite && (
        <Modal title="Invitar al equipo" close={() => I(false)}>
          {link ? (
            <>
              <p>Enlace de demostración para este navegador.</p>
              <input readOnly value={link} />
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(link);
                    toast('Enlace copiado');
                  } catch {
                    toast('Selecciona el enlace para copiarlo');
                  }
                }}
              >
                Copiar enlace
              </button>
            </>
          ) : (
            <Form
              label="Generar invitación simulada"
              fields={[
                {
                  key: 'email',
                  label: 'Correo ficticio del invitado',
                  type: 'email',
                },
              ]}
              submit={() => L(location.origin + '/unirse')}
            />
          )}
        </Modal>
      )}
    </>
  );
}
export function Departments() {
  const { s, update } = useDemo(),
    [edit, E] = useState<string | null>(null);
  return (
    <>
      <Title title="Departamentos" sub="Responsables y planificación por área.">
        <button className="primary" onClick={() => E('')}>
          <Plus />
          Crear departamento
        </button>
      </Title>
      <div className="deptGrid">
        {s.departments.map((d, i) => {
          const team = s.employees.filter((e) => e.dep === d.name && e.active);
          return (
            <article className="panel dept" key={d.name}>
              <div className={'deptIcon a' + (i % 5)}>{d.name.slice(0, 2)}</div>
              <h2>{d.name}</h2>
              <p>Responsable · {empName(s, d.lead)}</p>
              <hr />
              <div className="line">
                <span>{team.length} empleados</span>
                <b>
                  {num(
                    s.shifts
                      .filter(
                        (x) =>
                          inWeek(x.date, monday(today())) &&
                          team.some((e) => e.id === x.emp),
                      )
                      .reduce((n, x) => n + duration(x), 0),
                  )}{' '}
                  h
                </b>
              </div>
              <button onClick={() => E(d.name)}>
                <PenLine />
                Editar
              </button>
            </article>
          );
        })}
      </div>
      {edit !== null && (
        <Modal
          title={edit ? 'Editar departamento' : 'Nuevo departamento'}
          close={() => E(null)}
        >
          <Form
            fields={[
              { key: 'name', label: 'Nombre', value: edit },
              {
                key: 'lead',
                label: 'Responsable',
                value: s.departments.find((x) => x.name === edit)?.lead,
                options: s.employees
                  .filter((e) => e.active)
                  .map((e) => [e.id, e.name]),
              },
            ]}
            submit={(v) => {
              if (
                s.departments.some(
                  (d) =>
                    d.name.toLowerCase() === v.name.toLowerCase() &&
                    d.name !== edit,
                )
              )
                return 'Ya existe este departamento.';
              update((a) => {
                a.departments = a.departments
                  .filter((d) => d.name !== edit)
                  .concat({ name: v.name, lead: v.lead });
                a.employees
                  .filter((e) => e.dep === edit)
                  .forEach((e) => (e.dep = v.name));
              }, 'Departamento guardado');
              E(null);
            }}
          />
        </Modal>
      )}
    </>
  );
}
