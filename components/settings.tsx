'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useDemo } from '@/lib/repository';
import { Title, Form, Field, Modal, Table } from './ui';
import { PlanCards } from './marketing';
import { plans } from '@/config/plans';
export function Settings() {
  const { s, update, reset, toast } = useDemo(),
    [tab, T] = useState('Empresa');
  const defs: Record<string, Field[]> = {
    Empresa: [
      { key: 'company', label: 'Nombre de empresa', value: s.company },
      { key: 'sector', label: 'Sector', value: s.sector },
      {
        key: 'logo',
        label: 'Iniciales del logotipo',
        value: s.prefs.logo || 'HM',
      },
    ],
    Centros: [
      {
        key: 'sites',
        label: 'Centros de trabajo (uno por línea)',
        type: 'textarea',
        value: s.sites.join('\n'),
      },
    ],
    Horarios: [
      {
        key: 'zone',
        label: 'Zona horaria',
        options: ['Europe/Madrid', 'Atlantic/Canary', 'Europe/Lisbon'],
        value: s.zone,
      },
      {
        key: 'week',
        label: 'Jornada semanal de referencia',
        type: 'number',
        min: 1,
        max: 168,
        value: s.prefs.week || 40,
      },
    ],
    Preferencias: [
      {
        key: 'format',
        label: 'Formato del reloj en el encabezado',
        options: ['24 horas', '12 horas'],
        value: s.prefs.format,
      },
    ],
    Notificaciones: [
      {
        key: 'alerts',
        label: 'Indicador de avisos en la campana',
        options: ['Activado', 'Desactivado'],
        value: s.prefs.alerts,
      },
    ],
    Permisos: [
      {
        key: 'role',
        label: 'Rol simulado del gestor',
        options: ['Propietario', 'Administrador', 'Encargado'],
        value: s.prefs.role || 'Encargado',
      },
    ],
  };
  return (
    <>
      <Title
        title="Configuración"
        sub="Ajustes de empresa y preferencias del espacio de trabajo."
      />
      <section className="panel pad">
        <div className="tabs">
          {[
            'Empresa',
            'Centros',
            'Departamentos',
            'Permisos',
            'Horarios',
            'Preferencias',
            'Notificaciones',
            'Seguridad',
          ].map((v) => (
            <button
              key={v}
              className={v === tab ? 'selected' : ''}
              onClick={() => T(v)}
            >
              {v}
            </button>
          ))}
        </div>
        <h2>{tab}</h2>
        {defs[tab] ? (
          <div className="settingsForm">
            {tab === 'Empresa' && (
              <label className="field">
                Logotipo ficticio · PNG o JPEG, hasta 150 KB
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    if (
                      f.size > 150000 ||
                      !['image/png', 'image/jpeg'].includes(f.type)
                    ) {
                      toast('Usa un PNG o JPEG de hasta 150 KB');
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = () => {
                      const image = String(reader.result);
                      update((a) => {
                        a.prefs.image = image;
                      }, 'Logotipo actualizado');
                    };
                    reader.readAsDataURL(f);
                  }}
                />
              </label>
            )}
            {tab === 'Permisos' && (
              <p>
                {s.admin} · Gestión de empresa
                <br />
                {s.employees[0].name} · Empleado
              </p>
            )}
            <Form
              key={tab}
              fields={defs[tab]}
              submit={(v) =>
                update((a) => {
                  Object.assign(a.prefs, v);
                  if (v.company) {
                    a.company = v.company;
                    a.sector = v.sector;
                  }
                  if (v.zone) a.zone = v.zone;
                  if (v.sites)
                    a.sites = [
                      ...new Set(
                        v.sites
                          .split('\n')
                          .map((l) => l.trim())
                          .filter(Boolean),
                      ),
                    ];
                }, 'Configuración guardada')
              }
            />
          </div>
        ) : tab === 'Departamentos' ? (
          <Link className="btn" href="/panel/departamentos">
            Gestionar departamentos
          </Link>
        ) : (
          <>
            <p>
              Los permisos y accesos están simulados. Utiliza únicamente datos
              ficticios. El restablecimiento sustituye los cambios locales por
              los ejemplos iniciales.
            </p>
            <button
              onClick={() => {
                if (
                  confirm('¿Restablecer todos los datos de esta demostración?')
                )
                  reset();
              }}
            >
              Restablecer datos de demostración
            </button>
          </>
        )}
      </section>
    </>
  );
}
export function Subscription() {
  const { s, update } = useDemo(),
    [next, N] = useState('');
  return (
    <>
      <Title
        title="Mi suscripción"
        sub="Consulta tu plan y explora las opciones para tu equipo."
      />
      <div className="panel pad">
        <h3>Plan {s.plan}</h3>
        <p>
          Facturación mensual de demostración ·{' '}
          {plans.find((p) => p.name === s.plan)?.price} €/mes
        </p>
      </div>
      <PlanCards current={s.plan} select={N} />
      <h2>Facturación</h2>
      <Table
        cols={['Concepto', 'Importe cobrado', 'Estado']}
        rows={[[s.plan + ' · Suscripción simulada', '0,00 €', 'Sin cargos']]}
      />
      {next && (
        <Modal title={'Cambiar a ' + next} close={() => N('')}>
          <p>
            La selección se guardará en este navegador. Todos los precios son
            provisionales.
          </p>
          <button
            className="primary"
            onClick={() => {
              update((a) => {
                a.plan = next;
              }, 'Plan de demostración actualizado');
              N('');
            }}
          >
            Confirmar selección
          </button>
        </Modal>
      )}
    </>
  );
}
