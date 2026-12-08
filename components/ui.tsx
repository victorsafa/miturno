'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, ReactNode } from 'react';
import { CalendarClock, X, Search, Inbox, Check } from 'lucide-react';
import { Employee } from '@/lib/model';
export function Brand() {
  return (
    <Link className="brand" href="/">
      <span className="brandMark">
        <CalendarClock size={23} strokeWidth={2.2} />
      </span>
      MiTurno
    </Link>
  );
}
export function Avatar({ e }: { e?: Employee }) {
  return (
    <span className={'avatar a' + ((e?.avatar || 0) % 5)}>
      {e?.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('') || '—'}
    </span>
  );
}
export function Person({ e }: { e: Employee }) {
  return (
    <span className="person">
      <Avatar e={e} />
      <span>
        <b>{e.name}</b>
        <small>{e.job}</small>
      </span>
    </span>
  );
}
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span
      className={
        'tag ' +
        ([
          'Publicada',
          'Publicado',
          'Aprobada',
          'Activo',
          'Disponible',
        ].includes(String(children))
          ? 'green'
          : '')
      }
    >
      {children}
    </span>
  );
}
export function Title({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <header className="title">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="actions">{children}</div>
    </header>
  );
}
export function SearchBox({
  value,
  set,
}: {
  value: string;
  set: (v: string) => void;
}) {
  return (
    <label className="search">
      <Search size={16} />
      <input
        aria-label="Buscar"
        placeholder="Buscar empleado…"
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
export function Empty({
  text = 'Sin resultados para esta selección.',
}: {
  text?: string;
}) {
  return (
    <div className="empty">
      <Inbox size={24} />
      {text}
    </div>
  );
}
export function Table({ cols, rows }: { cols: string[]; rows: ReactNode[][] }) {
  return (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <Empty />}
    </div>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="modalHead">
        <h2>{title}</h2>
        <button aria-label="Cerrar" onClick={close}>
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export type Field = {
  key: string;
  label: string;
  type?: string;
  value?: string | number;
  options?: (string | [string, string])[];
  optional?: boolean;
  when?: [string, string];
  min?: number;
  max?: number;
};
export type Values = Record<string, string>;
export function Form({
  fields,
  submit,
  label = 'Guardar cambios',
  extra,
}: {
  fields: Field[];
  submit: (v: Values) => string | void;
  label?: string;
  extra?: ReactNode;
}) {
  const [err, setErr] = useState(''),
    [selection, setSelection] = useState<Values>({});
  const visible = fields.filter(
    (f) =>
      !f.when ||
      (selection[f.when[0]] ??
        fields.find((x) => x.key === f.when![0])?.value) === f.when[1],
  );
  return (
    <form
      onChange={(e) => {
        const el = e.target;
        if (!(el instanceof HTMLSelectElement)) return;
        if (fields.some((f) => f.when?.[0] === el.name))
          setSelection((prev) => ({ ...prev, [el.name]: el.value }));
      }}
      onSubmit={(e) => {
        e.preventDefault();
        const vals = Object.fromEntries(
          new FormData(e.currentTarget),
        ) as Values;
        for (const k in vals) vals[k] = vals[k].trim();
        if (visible.some((f) => !f.optional && !vals[f.key])) {
          setErr('Completa todos los campos obligatorios.');
          return;
        }
        setErr(submit(vals) || '');
      }}
    >
      {visible.map((f) => (
        <label key={f.key} className="field">
          {f.label}
          {f.options ? (
            <select
              aria-label={f.label}
              name={f.key}
              defaultValue={f.value}
              required={!f.optional}
            >
              {f.options.map((o) => {
                const [v, l] = Array.isArray(o) ? o : [o, o];
                return (
                  <option value={v} key={v}>
                    {l}
                  </option>
                );
              })}
            </select>
          ) : f.type === 'textarea' ? (
            <textarea
              name={f.key}
              required={!f.optional}
              defaultValue={f.value}
            />
          ) : (
            <input
              name={f.key}
              type={f.type || 'text'}
              min={f.min}
              max={f.max}
              required={!f.optional}
              defaultValue={f.value}
              autoComplete="off"
            />
          )}
        </label>
      ))}
      {err && (
        <p role="alert" className="error">
          {err}
        </p>
      )}
      <div className="actions formActions">
        {extra}
        <button className="primary">
          <Check size={16} />
          {label}
        </button>
      </div>
    </form>
  );
}
export function Select({
  value,
  set,
  options,
  label,
}: {
  value: string;
  set: (v: string) => void;
  options: (string | [string, string])[];
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
    >
      <option value="">{label}</option>
      {options.map((o) => {
        const [v, l] = Array.isArray(o) ? o : [o, o];
        return (
          <option key={v} value={v}>
            {l}
          </option>
        );
      })}
    </select>
  );
}
export function Stats({ items }: { items: [string, string | number][] }) {
  return (
    <div className="stats">
      {items.map(([l, v]) => (
        <article key={l}>
          <small>{l}</small>
          <strong>{v}</strong>
        </article>
      ))}
    </div>
  );
}
