'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  MonitorPlay,
  CalendarDays,
  Users,
  Clock3,
  Smartphone,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PanelsTopLeft,
  Menu,
  Hotel,
  Bell,
  LayoutGrid,
  MousePointer2,
} from 'lucide-react';
import { Brand, Tag, Form, Field } from './ui';
import { Grid } from './schedule';
import { nav } from './nav';
import { plans } from '@/config/plans';
import { today, monday, fmt, add } from '@/lib/model';
import { useDemo } from '@/lib/repository';
const links = [
  ['Inicio', '/'],
  ['Funcionalidades', '/#funcionalidades'],
  ['Cómo funciona', '/#como-funciona'],
  ['Precios', '/#precios'],
  ['Preguntas frecuentes', '/#preguntas'],
];
export function PlanCards({
  select,
  current,
}: {
  select?: (p: string) => void;
  current?: string;
}) {
  return (
    <div className="planGrid">
      {plans.map((p, i) => (
        <article className={'plan p' + i} key={p.name}>
          <h3>{p.name}</h3>
          <span className="price">
            {p.price} € <small>/ mes</small>
          </span>
          <p>{p.limit}</p>
          <hr />
          {p.features.map((x) => (
            <div key={x}>
              <Check size={15} />
              {x}
            </div>
          ))}
          {select ? (
            <button
              disabled={current === p.name}
              onClick={() => select(p.name)}
            >
              {current === p.name ? 'Plan actual' : 'Seleccionar plan'}
            </button>
          ) : (
            <Link className="btn" href={'/crear-empresa?plan=' + p.name}>
              Elegir {p.name}
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}
export function Preview() {
  const { s } = useDemo(),
    r = useRouter(),
    [w, W] = useState(monday(today()));
  return (
    <div className="previewFrame">
      <div className="browserBar">
        <i />
        <i />
        <i />
        <span>
          <PanelsTopLeft size={12} /> Espacio de trabajo · MiTurno
        </span>
      </div>
      <div className="previewBody">
        <aside>
          <Brand />
          <small>ESPACIO DE TRABAJO</small>
          {nav.slice(0, 7).map(({ id, label, Icon }) => (
            <Link
              className={id === 'cuadrante' ? 'active' : ''}
              key={id}
              href={'/panel/' + id}
            >
              <Icon />
              {label}
            </Link>
          ))}
        </aside>
        <div className="previewWork">
          <div className="previewTop">
            <span>
              <Hotel />
              {s.company}
              <ChevronDown size={11} />
            </span>
            <span>
              <i className="live" /> Demo en directo
            </span>
          </div>
          <div className="previewContent">
            <div className="previewHeading">
              <div>
                <p>Planificación</p>
                <h3>Cuadrante semanal</h3>
              </div>
              <Tag>{s.published.includes(w) ? 'Publicado' : 'Borrador'}</Tag>
            </div>
            <div className="previewTools">
              <span>
                <CalendarDays />
                {fmt(w)} – {fmt(add(w, 6))}
              </span>
              <button
                aria-label="Semana anterior"
                onClick={() => W(add(w, -7))}
              >
                <ChevronLeft />
              </button>
              <button
                aria-label="Semana siguiente"
                onClick={() => W(add(w, 7))}
              >
                <ChevronRight />
              </button>
              <Link href="/panel/cuadrante">
                Abrir cuadrante <ArrowRight />
              </Link>
            </div>
            <Grid
              s={s}
              employees={s.employees.slice(0, 5)}
              w={w}
              onEdit={() => r.push('/panel/cuadrante')}
              preview
            />
          </div>
        </div>
      </div>
    </div>
  );
}
export function Landing() {
  const [menu, M] = useState(false);
  return (
    <div className="landing">
      <header className="publicHeader">
        <div>
          <Brand />
          <nav>
            {links.map(([l, h]) => (
              <Link key={l} href={h}>
                {l}
              </Link>
            ))}
          </nav>
          <div className="actions">
            <Link className="loginLink" href="/iniciar-sesion">
              Iniciar sesión
            </Link>
            <Link className="btn primary" href="/crear-empresa">
              Crear empresa <ArrowRight />
            </Link>
            <button
              className="mobileToggle"
              aria-label="Menú"
              onClick={() => M(!menu)}
            >
              <Menu />
            </button>
          </div>
        </div>
        {menu && (
          <div className="mobileLinks">
            {links.map(([l, h]) => (
              <Link onClick={() => M(false)} key={l} href={h}>
                {l}
              </Link>
            ))}
            <Link href="/iniciar-sesion">Iniciar sesión</Link>
          </div>
        )}
      </header>
      <main>
        <section className="hero">
          <div className="heroCopy">
            <span className="heroLabel">
              <span className="live redDot" /> Gestión de turnos y equipos
            </span>
            <h1>
              Organiza tus equipos.
              <br />
              <em>Recupera tu tiempo.</em>
            </h1>
            <p>
              Gestiona turnos, empleados, horarios y ausencias
              <br className="desktopBreak" /> desde una única plataforma.
            </p>
            <div className="heroBtns">
              <Link className="btn primary" href="/demo">
                <MonitorPlay />
                Probar la demostración
              </Link>
              <Link className="btn" href="/crear-empresa">
                Crear mi empresa <ArrowRight />
              </Link>
            </div>
          </div>
          <Preview />
        </section>
        <section id="funcionalidades" className="marketingSection">
          <div className="sectionIntro">
            <p className="eyebrow">Funcionalidades</p>
            <h2>Todo tu equipo, en un solo lugar.</h2>
          </div>
          <div className="features">
            {[
              [
                CalendarDays,
                'Cuadrante semanal',
                'Planifica en menos tiempo y detecta solapamientos antes de publicar.',
              ],
              [
                Users,
                'Gestión de equipos',
                'Centraliza empleados, departamentos, documentos y solicitudes.',
              ],
              [
                Clock3,
                'Control horario',
                'Consulta las jornadas, los descansos y las diferencias de horas.',
              ],
              [
                Smartphone,
                'Portal del empleado',
                'Cada persona puede consultar sus turnos y avisos desde el móvil.',
              ],
            ].map(([I, t, p]) => {
              const Icon = I as typeof Users;
              return (
                <article key={String(t)}>
                  <Icon />
                  <h3>{String(t)}</h3>
                  <p>{String(p)}</p>
                </article>
              );
            })}
          </div>
        </section>
        <section id="como-funciona" className="steps marketingSection">
          <div>
            <p className="eyebrow">Cómo funciona</p>
            <h2>
              Del equipo al cuadrante
              <br />
              en tres pasos.
            </h2>
            {[
              ['Crea tu empresa', 'Configura tus centros y departamentos.'],
              ['Añade a tu equipo', 'Asigna puestos y horas contratadas.'],
              [
                'Publica los turnos',
                'Comparte el horario y gestiona los cambios.',
              ],
            ].map(([t, p], i) => (
              <article key={t}>
                <b>0{i + 1}</b>
                <div>
                  <h3>{t}</h3>
                  <p>{p}</p>
                </div>
              </article>
            ))}
          </div>
          <img
            src="/hospitalidad.jpg"
            alt="Interior de un restaurante"
            loading="lazy"
          />
        </section>
        <section id="precios" className="marketingSection">
          <p className="eyebrow">Precios orientativos</p>
          <h2>Un plan para cada equipo.</h2>
          <p>
            Tarifas provisionales por empresa. Selección simulada sin cargos.
          </p>
          <PlanCards />
        </section>
        <section id="preguntas" className="marketingSection faq">
          <h2>Preguntas frecuentes</h2>
          {[
            [
              '¿Necesito una tarjeta para probar MiTurno?',
              'Puedes acceder directamente a la demostración sin tarjeta ni credenciales.',
            ],
            [
              '¿Puede mi equipo acceder desde el móvil?',
              'Sí. El portal del empleado incluye horario, fichaje, documentos y solicitudes.',
            ],
            [
              '¿Dónde se guardan los cambios de la demo?',
              'En este navegador. Utiliza datos ficticios y restablécelos desde Configuración.',
            ],
            [
              '¿Puedo adaptar los departamentos?',
              'Puedes crear departamentos y asignar a cada persona desde el panel de empresa.',
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <ChevronDown />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </main>
      <footer>
        <Brand />
        <p>La gestión de equipos, sin complicaciones.</p>
        <Link href="/demo">
          Acceder a la demo <ArrowRight size={14} />
        </Link>
      </footer>
    </div>
  );
}
const authNames: Record<string, string> = {
  demo: 'Explora MiTurno',
  'iniciar-sesion': 'Iniciar sesión',
  'crear-cuenta': 'Crear cuenta',
  recuperar: 'Recuperar contraseña',
  'crear-empresa': 'Crear empresa',
  unirse: 'Unirse a una empresa',
  seleccionar: 'Seleccionar empresa',
};
export function Auth({ route }: { route: string }) {
  const { s, createCompany, companies, switchCompany, toast } = useDemo(),
    r = useRouter(),
    [done, D] = useState(false);
  const email: Field = {
      key: 'email',
      label: 'Correo de ejemplo',
      type: 'email',
    },
    name = { key: 'name', label: 'Nombre del administrador ficticio' },
    password = {
      key: 'password',
      label: 'Contraseña de prueba',
      type: 'password',
    };
  const fields: Field[] =
    route === 'crear-empresa'
      ? [
          { key: 'company', label: 'Nombre de la empresa ficticia' },
          {
            key: 'sector',
            label: 'Sector',
            options: ['Hostelería', 'Restauración', 'Comercio', 'Otro'],
          },
          {
            key: 'size',
            label: 'Número aproximado de trabajadores',
            type: 'number',
            min: 1,
          },
          name,
          email,
        ]
      : route === 'crear-cuenta'
        ? [name, email, password]
        : route === 'unirse'
          ? [
              {
                key: 'code',
                label: 'Código de invitación',
                value: 'MIRADOR-DEMO',
              },
            ]
          : route === 'recuperar'
            ? [email]
            : [email, password];
  return (
    <div className="auth">
      <Brand />
      <section className="authCard">
        <span className="heroLabel">
          <i className="live redDot" />
          Entorno de demostración
        </span>
        <h1>{authNames[route]}</h1>
        <p>
          {route === 'demo'
            ? 'Elige cómo quieres conocer la plataforma.'
            : 'Utiliza únicamente datos ficticios en este entorno local.'}
        </p>
        {route === 'seleccionar' ? (
          <div>
            {companies.map((c) => (
              <button
                className="line"
                key={c.id}
                onClick={() => {
                  switchCompany(c.id);
                  r.push('/panel/inicio');
                }}
              >
                <Hotel />
                {c.name}
                <ArrowRight />
              </button>
            ))}
            <Link className="btn" href="/crear-empresa">
              Crear otra empresa
            </Link>
          </div>
        ) : (
          route !== 'demo' &&
          (done ? (
            <p className="success">
              Recuperación simulada completada. Puedes acceder con los perfiles
              de prueba.
            </p>
          ) : (
            <Form
              key={route}
              label={
                route === 'recuperar' ? 'Simular recuperación' : 'Continuar'
              }
              fields={fields}
              submit={(v) => {
                if (route === 'recuperar') {
                  D(true);
                  return;
                }
                if (route === 'unirse' && v.code !== 'MIRADOR-DEMO')
                  return 'Código de demostración no válido.';
                if (route === 'crear-empresa') {
                  const plan = new URLSearchParams(location.search).get('plan');
                  createCompany(
                    v.company,
                    v.name,
                    v.sector,
                    v.size,
                    plans.some((p) => p.name === plan) ? plan! : 'Profesional',
                  );
                }
                toast('Acceso de demostración');
                r.push(
                  route === 'unirse'
                    ? '/empleado/inicio'
                    : route === 'crear-cuenta'
                      ? '/crear-empresa'
                      : '/seleccionar',
                );
              }}
            />
          ))
        )}
        <div className="roleLinks">
          <Link href="/panel/inicio">
            <LayoutGrid />
            Probar como encargado
            <ArrowRight />
          </Link>
          <Link href="/empleado/inicio">
            <Smartphone />
            Probar como empleado
            <ArrowRight />
          </Link>
        </div>
        <div className="authLinks">
          {[
            ['Crear cuenta', 'crear-cuenta'],
            ['Recuperar contraseña', 'recuperar'],
            ['Unirse a una empresa', 'unirse'],
            ['Iniciar sesión', 'iniciar-sesion'],
          ]
            .filter((v) => v[1] !== route)
            .map(([l, h]) => (
              <Link key={h} href={'/' + h}>
                {l}
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
