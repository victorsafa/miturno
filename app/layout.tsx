import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import './globals.css';
import { Repository } from '@/lib/repository';
export const metadata: Metadata = {
  title: 'MiTurno · Gestión de equipos y turnos',
  description: 'La gestión de equipos, sin complicaciones.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Repository>{children}</Repository>
      </body>
    </html>
  );
}
