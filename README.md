# MiTurno

Aplicación SaaS en español para planificar equipos, publicar turnos y consultar jornadas desde el móvil. La demostración local empieza con Hotel Mirador, 15 empleados ficticios, cinco departamentos y ocho semanas de planificación. El lunes de referencia se calcula al arrancar con la fecha de Madrid.

## Arranque en WSL

Se necesita Node.js 22.16 o superior y npm. En este ordenador se ha instalado una copia de Node para el usuario. En una terminal WSL, ejecuta:

```bash
cd /home/kraken/proyectos/miturno
export PATH="$HOME/.local/miturno-node/bin:$PATH"
npm ci
npm run dev -- -H 127.0.0.1 -p 3180
```

Abre [MiTurno local](http://localhost:3180). Si ya está en ejecución en ese puerto, basta con abrir la dirección. Para usar la compilación optimizada, detén primero el servidor de desarrollo y ejecuta:

```bash
npm run build
npm run start -- -H 127.0.0.1 -p 3180
```

Para abrirlo desde WSL en el navegador predeterminado de Windows:

```bash
cmd.exe /C start "" "http://localhost:3180"
```

## Recorrido de demostración

- Desde **Probar la demostración**, escoge **Probar como encargado** o **Probar como empleado**. Los accesos directos son [panel de gestión](http://localhost:3180/panel/inicio) y [portal de Lucía Martín](http://localhost:3180/empleado/inicio).
- En **Cuadrante**, selecciona una celda. Puedes modificar horarios, asignar un turno disponible, duplicar una jornada, aplicar una plantilla o registrar un día libre. El cálculo descuenta el descanso y admite turnos que terminan al día siguiente. Un turno partido se representa con un intervalo, el tiempo de descanso y su distribución en observaciones.
- Al editar una semana publicada, el portal conserva la versión publicada hasta que pulses **Publicar semana**. La exportación descarga un CSV compatible con hojas de cálculo.
- Desde **Empleados**, abre el nombre para consultar su ficha. El lápiz permite editar jornada, saldo inicial, departamento y estado. La invitación genera un enlace local de prueba y usa el código MIRADOR-DEMO.
- Desde el portal móvil, prueba entrada, descanso, reanudación y salida. Las jornadas aparecen en control horario. Envía una solicitud y resuélvela desde el panel de gestión en el mismo navegador.
- En **Vacaciones y ausencias**, consulta el saldo por persona y las coincidencias en el calendario. Los días se calculan como días naturales inclusivos para la simulación.
- Los informes muestran datos de turnos y fichajes, con filtros temporales y exportación CSV. Las horas extra son estimaciones frente a la planificación.
- **Documentos** permite incorporar metadatos de ejemplos y abrir una vista de muestra. En **Mi suscripción** se comparan tres planes y se simula la selección.
- **Configuración** permite gestionar el logotipo, centros, zona horaria, jornada de referencia y preferencias. En **Seguridad** se pueden restablecer las empresas y los cambios de esta demo.
- Crear una empresa genera un espacio local independiente precargado con un equipo ficticio. Se puede cambiar de empresa desde el menú de perfil.

## Datos y servicios

Los cambios se guardan en localStorage bajo `miturno.demo.v1`, separados por empresa y compartidos entre vistas del mismo origen. Las pestañas abiertas reciben los cambios mediante el evento storage. Utiliza siempre datos ficticios. El perfil del empleado representa a Lucía, y los perfiles se seleccionan libremente para facilitar la presentación. Los formularios de acceso y recuperación son simulaciones. Las contraseñas introducidas no se persisten.

La aplicación funciona sin credenciales. Correos, invitaciones externas, autenticación, permisos productivos, almacenamiento documental y facturación quedan pendientes de conectar a servicios reales. Ningún flujo procesa pagos. El control horario es una demostración, sin certificación laboral. Las preferencias de rol son ilustrativas. La planificación y el intercambio de datos son locales a este navegador.

## Estructura

| Directorio | Responsabilidad |
| --- | --- |
| app | App Router, rutas públicas y privadas de demostración, layout, tipografía local y estilos responsive |
| components | Componentes compartidos, navegación, marketing, cuadrante, empleados, operaciones, informes y ajustes |
| lib/model.ts | Entidades TypeScript, fechas, duración y exportación |
| lib/validation.ts | Validación de solapamientos |
| lib/repository.tsx | Acceso centralizado, cambios de empresa, persistencia, versiones publicadas y sincronización local |
| lib/seed.ts | Datos ficticios relativos a la fecha de arranque |
| config/plans.ts | Precios mensuales provisionales, límites y prestaciones de cada plan |
| supabase/migrations | Esquema PostgreSQL inicial con relaciones por empresa y políticas RLS |
| public | Recursos locales, incluida la fotografía del interior de restaurante de Unsplash |

## Conectar Supabase en una fase posterior

1. Crea un proyecto Supabase de desarrollo y revisa la migración `supabase/migrations/001_workspace.sql`. Aplícala en una base nueva con el editor SQL o con la CLI de Supabase una vez vinculada al proyecto de pruebas.
2. Copia `.env.example` a `.env.local` y configura la URL y la clave pública. Una clave privada, si fuese necesaria para tareas administrativas, solo debe leerse en módulos de servidor. Las variables son una reserva para el adaptador futuro. Rellenarlas por sí solas no activa servicios externos.
3. Implementa un adaptador en la frontera del repositorio. Usa las sesiones de Supabase Auth y valida en servidor la empresa activa, la membresía, el rol, el recurso solicitado y sus relaciones antes de cada operación.
4. El esquema incluye empresas, perfiles de usuario, membresías por empresa, centros, departamentos, empleados, turnos, fichajes, solicitudes, saldos, documentos, avisos y suscripciones. Las claves compuestas impiden referencias entre empresas. Las lecturas se limitan por RLS. Las escrituras desde el cliente están cerradas de inicio.
5. Implementa transacciones para publicar semanas, aprobar solicitudes y registrar fichajes, con comprobación concurrente de solapamientos. Diseña los permisos de escritura mínimos, auditoría, calendario laboral, política de descansos y zonas horarias. Añade almacenamiento privado y enlaces firmados antes de introducir documentos reales.
6. Verifica los permisos con empleados y gestores de dos empresas en un proyecto de prueba antes de habilitar datos reales. Mantén un origen de demostración independiente.

## Comprobaciones

```bash
npm run typecheck
npm run lint
npm run build
```

El directorio se ha preparado para ejecución local. Los recursos de la interfaz, iconos, fuentes y fotografía están incluidos en el proyecto o sus dependencias.
