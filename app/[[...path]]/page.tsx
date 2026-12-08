import { notFound } from 'next/navigation';
import { Application } from '@/components/application';
const paths = [
  '',
  'demo',
  'iniciar-sesion',
  'crear-cuenta',
  'crear-empresa',
  'unirse',
  'seleccionar',
  'recuperar',
  ...'inicio cuadrante empleados departamentos control-horario solicitudes ausencias documentos informes notificaciones configuracion suscripcion'
    .split(' ')
    .map((p) => 'panel/' + p),
  ...'inicio horario fichar solicitudes perfil documentos notificaciones'
    .split(' ')
    .map((p) => 'empleado/' + p),
];
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const route = (await params).path?.join('/') || '';
  if (!paths.includes(route)) notFound();
  return <Application route={route} />;
}
