"use client";

import { useEffect, useRef, useState } from "react";
import styles from "../ProductDemo.module.css";
import {
  Badge, Btn, Drawer, Facts, Kpis, Pills, Rows, Search, ViewHead,
  matches, money, useReducedMotion, type DemoProps,
} from "./kit";
import { AUTOMATIONS, CUSTOMERS, EVENTS, ORDERS, REPORTS, SERIES, STOCK, type OrderStatus } from "./data/erp";

const CHART_W = 600;
const CHART_H = 180;
const points = SERIES.map((v, i) => [
  (i / (SERIES.length - 1)) * CHART_W,
  CHART_H - (v / 80) * CHART_H,
]);
const LINE = points
  .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
  .join(" ");
const AREA = `${LINE} L${CHART_W},${CHART_H} L0,${CHART_H} Z`;
const [lastX, lastY] = points[points.length - 1];

type Order = (typeof ORDERS)[number];
const total = (o: Order) => o.lines.reduce((s, l) => s + l.qty * l.price, 0);
const statusTone = (s: OrderStatus) => (s === "Delivered" ? "good" : s === "Shipped" ? undefined : "warn");

export default function Erp({ on, view, toast }: DemoProps) {
  const [orders, setOrders] = useState(ORDERS);
  const [stock, setStock] = useState(() => STOCK.map((s) => ({ ...s, reordered: false })));
  const [autos, setAutos] = useState(AUTOMATIONS);
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<"All" | OrderStatus>("All");
  const [qStock, setQStock] = useState("");
  const [qCust, setQCust] = useState("");

  const order = orders.find((o) => o.id === open);
  const customer = CUSTOMERS.find((c) => c.name === open);
  const close = () => setOpen(null);

  return (
    <>
      {view === 0 ? <Overview on={on} /> : null}

      {view === 1 ? (
        <>
          <ViewHead title="Orders">
            <Pills label="Filter orders" options={["All", "Processing", "Shipped", "Delivered"] as const} value={filter} onChange={setFilter} />
          </ViewHead>
          <Rows
            items={orders.filter((o) => filter === "All" || o.status === filter)}
            keyOf={(o) => o.id}
            label={(o) => `Open order ${o.id}`}
            cols="5em 2fr 1fr 1fr auto"
            head={["Order", "Customer", "Date", "Total", "Status"]}
            cells={(o) => [o.id, o.customer, o.date, money(total(o)), <Badge key="s" tone={statusTone(o.status)}>{o.status}</Badge>]}
            onOpen={(o) => setOpen(o.id)}
          />
        </>
      ) : null}

      {view === 2 ? (
        <>
          <ViewHead title="Inventory">
            <Search label="Search stock" value={qStock} onChange={setQStock} />
          </ViewHead>
          <Rows
            items={stock.filter((s) => matches(qStock, s.name, s.sku))}
            keyOf={(s) => s.sku}
            cols="6em 2fr 1fr 1fr auto"
            head={["SKU", "Item", "On hand", "Reorder at", ""]}
            cells={(s) => [
              s.sku,
              s.name,
              <>
                {s.onHand} {s.onHand <= s.reorderAt ? <Badge tone="bad">Low</Badge> : null}
              </>,
              s.reorderAt,
              s.onHand > s.reorderAt ? "" : s.reordered ? (
                <Badge tone="good">Reorder drafted</Badge>
              ) : (
                <Btn onClick={() => setStock((all) => all.map((x) => (x.sku === s.sku ? { ...x, reordered: true } : x)))}>
                  Draft reorder
                </Btn>
              ),
            ]}
          />
        </>
      ) : null}

      {view === 3 ? (
        <>
          <ViewHead title="Customers">
            <Search label="Search customers" value={qCust} onChange={setQCust} />
          </ViewHead>
          <Rows
            items={CUSTOMERS.filter((c) => matches(qCust, c.name, c.city))}
            keyOf={(c) => c.name}
            label={(c) => `Open ${c.name}`}
            cols="2fr 1fr 1fr 1fr"
            head={["Customer", "City", "Orders", "Spent"]}
            cells={(c) => [c.name, c.city, c.orders, money(c.spent)]}
            onOpen={(c) => setOpen(c.name)}
          />
        </>
      ) : null}

      {view === 4 ? (
        <>
          <ViewHead title="Automations" />
          <Rows
            items={autos}
            keyOf={(a) => a.name}
            cols="2fr 1.4fr 5em auto"
            head={["Automation", "Runs when", "Runs", ""]}
            cells={(a) => [
              a.name,
              a.when,
              a.runs,
              <button
                key="t"
                type="button"
                role="switch"
                aria-checked={a.on}
                aria-label={a.name}
                className={styles.switch}
                onClick={() => setAutos((all) => all.map((x) => (x.name === a.name ? { ...x, on: !x.on } : x)))}
              >
                {a.on ? "On" : "Off"}
              </button>,
            ]}
          />
        </>
      ) : null}

      {view === 5 ? (
        <>
          <ViewHead title="Reports">
            <Btn onClick={toast}>New report</Btn>
          </ViewHead>
          <Rows
            items={REPORTS}
            keyOf={(r) => r.name}
            cols="2fr 1fr 1fr auto"
            head={["Report", "Schedule", "Last sent", ""]}
            cells={(r) => [r.name, r.schedule, r.last, <Btn key="e" onClick={toast}>Export</Btn>]}
          />
        </>
      ) : null}

      {order ? (
        <Drawer
          title={`Order ${order.id}`}
          onClose={close}
          actions={
            <>
              <Btn onClick={toast}>Print invoice</Btn>
              {order.status === "Processing" ? (
                <Btn primary onClick={() => setOrders((all) => all.map((o) => (o.id === order.id ? { ...o, status: "Shipped" } : o)))}>
                  Mark as shipped
                </Btn>
              ) : null}
            </>
          }
        >
          <Facts items={[["Customer", order.customer], ["Placed", order.date], ["Status", <Badge key="s" tone={statusTone(order.status)}>{order.status}</Badge>]]} />
          <Rows
            items={order.lines}
            keyOf={(l) => l.item}
            cols="2fr 3em auto"
            head={["Item", "Qty", "Amount"]}
            cells={(l) => [l.item, l.qty, money(l.qty * l.price)]}
          />
          <Facts items={[["Total", money(total(order))]]} />
        </Drawer>
      ) : null}

      {customer ? (
        <Drawer title={customer.name} onClose={close} actions={<Btn onClick={toast}>Send statement</Btn>}>
          <Facts
            items={[
              ["City", customer.city],
              ["Contact", customer.contact],
              ["Orders", customer.orders],
              ["Total spent", money(customer.spent)],
            ]}
          />
        </Drawer>
      ) : null}
    </>
  );
}

/* the original operations overview, unchanged */
function Overview({ on }: { on: boolean }) {
  const reduced = useReducedMotion();
  // newest first; each entry keeps a unique key so the arrival animates
  const [feed, setFeed] = useState(() =>
    EVENTS.slice(0, 5).map((e, i) => ({ ...e, key: i })),
  );
  // survives the slideshow leaving and coming back, so keys never repeat
  const next = useRef(5);

  useEffect(() => {
    if (!on || reduced) return;
    const id = window.setInterval(() => {
      // built outside the updater: StrictMode runs updaters twice
      const n = next.current++;
      const item = { ...EVENTS[n % EVENTS.length], key: n };
      setFeed((f) => [item, ...f.slice(0, 4)]);
    }, 2200);
    return () => window.clearInterval(id);
  }, [on, reduced]);

  return (
    <>
      <Kpis
        on={on}
        items={[
          { label: "Revenue this month", to: 482190, prefix: "$", note: "+18.4% vs last month" },
          { label: "Orders", to: 1284, note: "+9.1% vs last month" },
          { label: "Hours saved by automation", to: 312, suffix: " h", note: "Across 14 workflows" },
        ]}
      />
      <div className={styles.panels}>
        <div className={styles.panel}>
          <span className={styles.panelTitle}>Revenue, last 12 weeks</span>
          <div className={styles.plot}>
            <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none" aria-hidden="true">
              {[0.25, 0.5, 0.75].map((f) => (
                <line key={f} x1="0" x2={CHART_W} y1={CHART_H * f} y2={CHART_H * f} />
              ))}
              <path className={styles.area} d={AREA} />
              <path className={styles.line} d={LINE} pathLength={1} />
            </svg>
            <span
              className={styles.point}
              style={{
                left: `${(lastX / CHART_W) * 100}%`,
                top: `${(lastY / CHART_H) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className={styles.panel}>
          <span className={styles.panelTitle}>AI automations</span>
          <ul className={styles.feed} aria-live="off">
            {feed.map((e, i) => (
              <li key={e.key}>
                <b className={styles.tag}>{e.tag}</b>
                <span>{e.text}</span>
                <time>{i ? `${i * 2}m ago` : "just now"}</time>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
