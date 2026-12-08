import { State, Employee, Shift, today, monday, add, work } from './model';
export function seed(): State {
  const d = today(),
    w = monday(d);
  const names = [
    'Lucía Martín',
    'Pablo García',
    'Elena Ruiz',
    'Adrián López',
    'Clara Vidal',
    'Hugo Navarro',
    'Marta Ríos',
    'Diego Soto',
    'Sara Gil',
    'Álex Romero',
    'Inés Vega',
    'Bruno León',
    'Alba Santos',
    'Mario Ortiz',
    'Eva Soler',
  ];
  const deps = ['Sala', 'Cocina', 'Recepción', 'Administración', 'Limpieza'];
  const employees: Employee[] = names.map((name, i) => ({
    name,
    id: 'e' + i,
    dep: deps[i % 5],
    job: [
      'Camarera',
      'Cocinero',
      'Recepcionista',
      'Administrativo',
      'Gobernanta',
    ][i % 5],
    hours: i % 4 === 0 ? 32 : 40,
    email: 'empleado' + (i + 1) + '@mirador.example',
    phone: '000 000 ' + String(i + 1).padStart(3, '0'),
    active: true,
    balance: 22 + (i % 5),
    avatar: i + 1,
  }));
  const shifts: Shift[] = [];
  for (let week = -4; week < 4; week++)
    for (let i = 0; i < 15; i++)
      for (let j = 0; j < 7; j++) {
        const date = add(w, week * 7 + j),
          k =
            i % 5 === 1
              ? 1
              : i % 5 === 2
                ? 2
                : i % 5 === 3
                  ? 0
                  : i % 5 === 4
                    ? 1
                    : 0;
        const kind =
          i === 6 && week === 1 && j <= 4
            ? 'Vacaciones'
            : (j + i) % 7 >= 5
              ? 'Libre'
              : i === 7
                ? 'Partido'
                : ['Mañana', 'Tarde', 'Noche'][k];
        shifts.push({
          id: [date, i].join('_'),
          emp: 'e' + i,
          date,
          start: kind === 'Partido' ? '10:00' : ['07:00', '15:00', '23:00'][k],
          end: kind === 'Partido' ? '20:00' : ['15:00', '23:00', '07:00'][k],
          rest: kind === 'Partido' ? 120 : 0,
          kind,
          note: kind === 'Partido' ? 'Descanso de 14:00 a 16:00' : '',
        });
      }
  shifts.push({
    id: 'vacante',
    emp: '',
    date: add(w, 4),
    kind: 'Tarde',
    start: '16:00',
    end: '20:00',
    rest: 0,
    note: '',
  });
  return {
    version: 1,
    company: 'Hotel Mirador',
    sector: 'Hostelería',
    sites: ['Centro principal'],
    admin: 'Álvaro Moreno',
    zone: 'Europe/Madrid',
    plan: 'Profesional',
    employees,
    departments: deps.map((name, i) => ({ name, lead: 'e' + i })),
    shifts,
    requests: [
      'Vacaciones',
      'Intercambio de turno',
      'Día libre',
      'Vacaciones',
    ].map((kind, i) => ({
      id: 'r' + i,
      emp: 'e' + [0, 2, 4, 6][i],
      kind,
      date: add(w, i === 3 ? 7 : i === 1 ? 14 : 15 + i),
      end: add(w, i === 3 ? 11 : i === 1 ? 14 : 15 + i),
      status: i === 3 ? 'Aprobada' : 'Pendiente',
      note: 'Solicitud de demostración',
      peer: i === 1 ? 'e3' : '',
    })),
    punches: shifts
      .filter((s) => work(s) && s.date < d && s.emp)
      .map((s, i) => {
        const start = new Date(s.date + 'T' + s.start).getTime();
        return {
          id: 'p' + s.id,
          emp: s.emp,
          start,
          end:
            start +
            (s.kind === 'Partido' ? 10 : 8) * 3600000 +
            (i % 3) * 300000,
          rest: s.rest * 60000,
          breakStart: 0,
        };
      }),
    docs: [
      'Nómina de ejemplo',
      'Contrato de muestra',
      'Manual de bienvenida',
      'Comunicado de equipo',
    ].map((name, i) => ({
      id: 'd' + i,
      name,
      category: [
        'Nóminas',
        'Contratos',
        'Documentos laborales',
        'Comunicados internos',
      ][i],
      date: d,
      emp: i < 2 ? 'e0' : '',
    })),
    notices: [
      'Cuadrante publicado',
      'Turno modificado',
      'Solicitud de vacaciones',
      'Solicitud aprobada',
      'Recordatorio de fichaje',
      'Nuevo documento',
    ].map((title, i) => ({
      id: 'n' + i,
      title,
      detail: [
        'El horario semanal ya está disponible.',
        'Revisa tu horario personal.',
        'Lucía ha solicitado vacaciones.',
        'Las vacaciones de Marta están confirmadas.',
        'Recuerda registrar tu jornada.',
        'Manual de bienvenida disponible.',
      ][i],
      emp: ['', '', 'admin', 'e6', 'e0', ''][i],
      read: i > 2,
      date: d,
    })),
    published: Array.from({ length: 6 }, (_, i) => add(w, (1 - i) * 7)),
    prefs: { seedWeek: w },
    log: ['Cuadrante semanal publicado', 'Manual de bienvenida incorporado'],
  };
}
