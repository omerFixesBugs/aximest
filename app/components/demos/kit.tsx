"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import styles from "../ProductDemo.module.css";

/** What the demo window hands every product demo. */
export type DemoProps = {
  /** True while this demo is on screen; starts the count-ups. */
  on: boolean;
  /** Index into the product's nav list. */
  view: number;
  go: (view: number) => void;
  /** Shows "This is a demo with sample data." for buttons that need a real system. */
  toast: () => void;
};

const noop = () => () => {};

export function useReducedMotion() {
  return useSyncExternalStore(
    noop,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** Counts from 0 to `to` once `start` flips, easing out. */
export function Count({
  to,
  start,
  prefix = "",
  suffix = "",
}: {
  to: number;
  start: boolean;
  prefix?: string;
  suffix?: string;
}) {
  const [n, setN] = useState(0);
  // counts up once; later changes (a sale, a payment) just show the new number
  const [played, setPlayed] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!start || reduced || played) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1600);
      setN(Math.round(to * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setPlayed(true);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, start, reduced, played]);
  return (
    <>
      {prefix}
      {/* taka amounts use Bangladeshi grouping (৳8,14,500), like the real apps */}
      {(reduced || played ? to : n).toLocaleString(prefix === "৳" ? "en-IN" : "en-US")}
      {suffix}
    </>
  );
}

export type Kpi = {
  label: string;
  to: number;
  prefix?: string;
  suffix?: string;
  note: string;
};

export function Kpis({ items, on }: { items: Kpi[]; on: boolean }) {
  return (
    <div className={styles.kpis}>
      {items.map((k) => (
        <div key={k.label}>
          <span>{k.label}</span>
          <strong>
            <Count to={k.to} start={on} prefix={k.prefix} suffix={k.suffix} />
          </strong>
          <em>{k.note}</em>
        </div>
      ))}
    </div>
  );
}

/** Invisible full-size button over a row or card, so its own layout stays as it was. */
export function Hit({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className={styles.hit} aria-label={label} onClick={onClick} />;
}

/** Title row of a view, with its actions on the right. */
export function ViewHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={styles.viewHead}>
      <h3>{title}</h3>
      {children ? <div className={styles.viewActions}>{children}</div> : null}
    </div>
  );
}

export function Search({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <input
      type="search"
      className={styles.search}
      placeholder={label}
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function Pills<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className={styles.pills} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function Btn({
  children,
  onClick,
  primary,
}: {
  children: ReactNode;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button type="button" className={styles.btn} data-primary={primary || undefined} onClick={onClick}>
      {children}
    </button>
  );
}

export type Tone = "good" | "warn" | "bad" | undefined;

export function Badge({ tone, children }: { tone?: Tone; children: ReactNode }) {
  return (
    <b className={styles.badge} data-tone={tone}>
      {children}
    </b>
  );
}

/**
 * A list of rows laid out as a table. Each row is one button, so it opens with
 * a click, a tap, Enter or Space. `cols` sets the grid, e.g. "2fr 1fr auto".
 */
export function Rows<T>({
  items,
  keyOf,
  cells,
  head,
  cols,
  onOpen,
  label,
  empty = "Nothing matches.",
}: {
  items: T[];
  keyOf: (item: T) => string;
  cells: (item: T) => ReactNode[];
  head?: string[];
  cols: string;
  onOpen?: (item: T) => void;
  label?: (item: T) => string;
  empty?: string;
}) {
  return (
    <div className={styles.rows} style={{ ["--cols" as string]: cols }}>
      {head ? (
        <div className={styles.rowHead} aria-hidden="true">
          {head.map((h, i) => (
            <span key={i}>{h}</span>
          ))}
        </div>
      ) : null}
      <ul>
        {items.length === 0 ? <li className={styles.rowEmpty}>{empty}</li> : null}
        {items.map((item) => (
          <li key={keyOf(item)} className={styles.row}>
            {cells(item).map((c, i) => (
              <span key={i}>{c}</span>
            ))}
            {onOpen ? (
              <Hit label={label ? label(item) : `Open ${keyOf(item)}`} onClick={() => onOpen(item)} />
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The detail panel that slides over the right of the window. Esc or the close
 * button shuts it, and focus goes back to what opened it.
 */
export function Drawer({
  title,
  onClose,
  children,
  actions,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    close.current?.focus();
    return () => opener?.focus?.();
  }, []);

  return (
    <div
      className={styles.drawer}
      role="dialog"
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <div className={styles.drawerHead}>
        <h4>{title}</h4>
        <button type="button" ref={close} className={styles.btn} onClick={onClose} aria-label="Close details">
          ✕
        </button>
      </div>
      <div className={styles.drawerBody}>{children}</div>
      {actions ? <div className={styles.drawerActions}>{actions}</div> : null}
    </div>
  );
}

/** Label / value pairs inside a drawer. */
export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className={styles.facts}>
      {items.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export const money = (n: number, sign = "$") => `${n < 0 ? "-" : ""}${sign}${Math.abs(n).toLocaleString("en-US")}`;

/** Bangladeshi grouping, as the real apps show it: ৳1,84,250. */
export const taka = (n: number) => `৳${Math.round(n).toLocaleString("en-IN")}`;

/** Case-insensitive match against any of the given fields. */
export const matches = (q: string, ...fields: string[]) =>
  !q || fields.some((f) => f.toLowerCase().includes(q.trim().toLowerCase()));
