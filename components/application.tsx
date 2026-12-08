'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  Bell,
  Hotel,
  Menu,
  ChevronDown,
  ChevronRight,
  Home,
  CalendarDays,
  Clock3,
  Inbox,
  User,
  LogOut,
  Smartphone,
  PanelLeft,
  Building2,
} from 'lucide-react';
import { nav } from './nav';
import { Brand, Avatar, Title, Form } from './ui';
import { useDemo } from '@/lib/repository';
import { today, fmt } from '@/lib/model';
import { Auth, Landing } from './marketing';
import { Schedule } from './schedule';
import { Employees, Departments, Profile } from './team';
import {
  ClockView,
  Absences,
  Requests,
  Documents,
  Notices,
} from './operations';
import { Dashboard, PersonalCalendar, Reports } from './overview';
import { Settings, Subscription } from './settings';
const personalNav = [
  { id: 'inicio', label: 'Inicio', Icon: Home },
  { id: 'horario', label: 'Horario', Icon: CalendarDays },
  { id: 'fichar', label: 'Fichar', Icon: Clock3 },
  { id: 'solicitudes', label: 'Solicitudes', Icon: Inbox },
  { id: 'perfil', label: 'Perfil', Icon: User },
];
export function Application({ route }: { route: string }) {
  const { s, update } = useDemo(),
    [menu, M] = useState(false),
    [profile, P] = useState(false);
  const [scope, page] = route.split('/'),
    personal = scope === 'empleado',
    id = personal ? 'e0' : undefined,
    me = s.employees[0];
  if (!route) return <Landing />;
  if (!page) return <Auth route={route} />;
  const list = personal ? personalNav : nav;
  const label = list.find((n) => n.id === page)?.label || page;
  const content = () => {
    switch (page) {
      case 'inicio':
        return <Dashboard personal={id} />;
      case 'cuadrante':
        return <Schedule />;
      case 'empleados':
        return <Employees />;
      case 'departamentos':
        return <Departments />;
      case 'fichar':
      case 'control-horario':
        return <ClockView personal={id} />;
      case 'solicitudes':
        return <Requests personal={id} />;
      case 'ausencias':
        return <Absences />;
      case 'documentos':
        return <Documents personal={id} />;
      case 'notificaciones':
        return <Notices personal={id} />;
      case 'informes':
        return <Reports />;
      case 'configuracion':
        return <Settings />;
      case 'suscripcion':
        return <Subscription />;
      case 'horario':
        return <PersonalCalendar />;
      case 'perfil':
        return (
          <>
            <Title title="Mi perfil" sub={s.company}>
              <Link href="/empleado/documentos" className="btn">
                Mis documentos
              </Link>
            </Title>
            <div className="panel pad">
              <Profile e={me} />
              <h2>Preferencias personales</h2>
              <Form
                fields={[
                  {
                    key: 'reminder',
                    label: 'Recordatorios en mi perfil',
                    options: ['Activados', 'Desactivados'],
                    value: s.prefs.reminder,
                  },
                ]}
                submit={(v) =>
                  update((a) => {
                    a.prefs.reminder = v.reminder;
                  }, 'Preferencias guardadas')
                }
              />
            </div>
          </>
        );
    }
  };
  const unread = s.notices.filter(
    (x) => !x.read && (!id || !x.emp || x.emp === id),
  ).length;
  return (
    <div className={'shell ' + (personal ? 'personal' : '')}>
      {!personal && (
        <>
          <aside className={'sidebar ' + (menu ? 'opened' : '')}>
            <Brand />
            <div className="workspaceName">
              <span>
                {s.prefs.image ? (
                  <img src={s.prefs.image} alt="Logotipo de empresa" />
                ) : (
                  s.prefs.logo || 'HM'
                )}
              </span>
              <div>
                <b>{s.company}</b>
                <small>Espacio de trabajo</small>
              </div>
            </div>
            <small>GESTIÓN DEL EQUIPO</small>
            <nav>
              {list.map(({ id: n, label: l, Icon }) => (
                <Link
                  className={n === page ? 'active' : ''}
                  key={n}
                  href={'/panel/' + n}
                  onClick={() => M(false)}
                >
                  <Icon />
                  {l}
                </Link>
              ))}
            </nav>
            <Link className="switch" href="/demo">
              <LogOut />
              Cambiar de perfil
            </Link>
          </aside>
          {menu && (
            <button
              aria-label="Cerrar navegación"
              className="scrim"
              onClick={() => M(false)}
            />
          )}
        </>
      )}
      <div className="workspace">
        <header className="appHeader">
          <div className="actions">
            {personal ? (
              <Brand />
            ) : (
              <button
                className="mobileToggle"
                aria-label="Abrir navegación"
                onClick={() => M(true)}
              >
                <Menu />
              </button>
            )}
            <Building2 />
            <b>{s.company}</b>
            <ChevronRight />
            <span>{label}</span>
          </div>
          <div className="actions">
            <span className="headerDate">
              {fmt(today(), { day: 'numeric', month: 'long' })} ·{' '}
              {new Date().toLocaleTimeString('es-ES', {
                timeZone: s.zone,
                hour: '2-digit',
                minute: '2-digit',
                hour12: s.prefs.format === '12 horas',
              })}
            </span>
            <span className="demoBadge">Demo</span>
            <Link
              className="bell"
              aria-label="Notificaciones"
              href={'/' + scope + '/notificaciones'}
            >
              <Bell />
              {unread > 0 && s.prefs.alerts !== 'Desactivado' && <i />}
            </Link>
            <button
              className="profileButton"
              aria-label="Menú de perfil"
              onClick={() => P(!profile)}
            >
              {personal ? (
                <Avatar e={me} />
              ) : (
                <span className="avatar a0">
                  {s.admin
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')}
                </span>
              )}
              <ChevronDown />
            </button>
          </div>
          {profile && (
            <div className="profileMenu">
              <b>{personal ? me.name : s.admin}</b>
              <small>
                {personal ? 'Empleado' : s.prefs.role || 'Encargado'}
              </small>
              <Link href={personal ? '/panel/inicio' : '/empleado/inicio'}>
                Cambiar de vista
              </Link>
              <Link href="/seleccionar">Seleccionar empresa</Link>
              <Link href="/">Salir de la demo</Link>
            </div>
          )}
        </header>
        <main className="workMain" key={route}>
          {content()}
        </main>
      </div>
      {personal && (
        <nav className="bottomNav">
          {personalNav.map(({ id: n, label: l, Icon }) => (
            <Link
              className={n === page ? 'selected' : ''}
              href={'/empleado/' + n}
              key={n}
            >
              <Icon />
              {l}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
