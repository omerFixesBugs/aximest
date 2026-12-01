"use client";

import { useRef, useState, type ReactNode } from "react";
import o from "./One.module.css";
import { Drawer, Facts, Rows, matches, taka, type DemoProps } from "./kit";
import {
  BUSY, CATEGORIES, CHANNELS, COUNTER, DAYS, ITEMS_SOLD_BEFORE, MONTH, MONTH_SOLD, ORDERS_BEFORE, OUTLETS,
  PAYMENT_METHODS, PRODUCTS, SALES, SUPPLIERS, WEEKS,
  type OutletId, type PaymentMethod, type Product, type Sale,
} from "./data/one";

/** The real app's top nav, trimmed to the views this demo has (same order as ProductDemo's list). */
const ONE_NAV = ["Overview", "Register", "Inventory", "Outlets", "Suppliers", "Reports"];

type Where = OutletId | "all";

const outletName = (id: OutletId) => OUTLETS.find((x) => x.id === id)!.name;
const saleTotal = (s: Sale) => s.lines.reduce((n, l) => n + l.qty * l.price, 0);
const saleItems = (s: Sale) => s.lines.reduce((n, l) => n + l.qty, 0);
const onHand = (p: Product, at: Where) =>
  at === "all" ? OUTLETS.reduce((n, x) => n + p.stock[x.id], 0) : p.stock[at];
const level = (p: Product, at: Where) => (at === "all" ? p.reorderAt * OUTLETS.length : p.reorderAt);
type Status = "In stock" | "Low" | "Out of stock";
const status = (p: Product, at: Where): Status =>
  onHand(p, at) === 0 ? "Out of stock" : onHand(p, at) <= level(p, at) ? "Low" : "In stock";
const initials = (name: string) =>
  name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export default function One({ on, view, go, toast }: DemoProps) {
  const [products, setProducts] = useState(PRODUCTS);
  const [sales, setSales] = useState(SALES);
  const [suppliers, setSuppliers] = useState(SUPPLIERS);
  const [stockFilter, setStockFilter] = useState<"All stock" | Status>("All stock");

  const completeSale = (cart: { id: string; qty: number }[], method: PaymentMethod) => {
    // the counter's sample sales end at 0141, so the next one is 0142
    const n = sales.filter((s) => s.id.startsWith(COUNTER.code)).length + 141;
    const sale: Sale = {
      id: `${COUNTER.code}-${String(n).padStart(4, "0")}`,
      time: new Date().toTimeString().slice(0, 5),
      outlet: COUNTER.outlet,
      method,
      lines: cart.map((c) => ({ id: c.id, qty: c.qty, price: products.find((p) => p.id === c.id)!.price })),
    };
    setSales((all) => [sale, ...all]);
    setProducts((all) =>
      all.map((p) => {
        const line = cart.find((c) => c.id === p.id);
        return line ? { ...p, stock: { ...p.stock, [COUNTER.outlet]: p.stock[COUNTER.outlet] - line.qty } } : p;
      }),
    );
    return sale;
  };

  const shared = { products, sales, toast, go };

  return (
    <div className={o.app} data-on={on || undefined}>
      <header className={o.top}>
        <span className={o.logo}>
          <i aria-hidden="true">A</i>
          Aximest One
        </span>
        <nav className={o.nav} aria-label="Aximest One">
          {ONE_NAV.map((n, i) => (
            <button key={n} type="button" aria-current={i === view ? "page" : undefined} onClick={() => go(i)}>
              {n}
            </button>
          ))}
        </nav>
        <span className={o.user}>
          <i aria-hidden="true">OW</i>
          <span>
            Owner
            <small>All outlets</small>
          </span>
        </span>
      </header>

      <div className={o.page}>
        {view === 0 ? <Overview {...shared} /> : null}
        {view === 1 ? <Register {...shared} completeSale={completeSale} /> : null}
        {view === 2 ? <Inventory {...shared} filter={stockFilter} setFilter={setStockFilter} /> : null}
        {view === 3 ? <Outlets {...shared} /> : null}
        {view === 4 ? (
          <Suppliers
            suppliers={suppliers}
            pay={(name) => setSuppliers((all) => all.map((s) => (s.name === name ? { ...s, due: 0 } : s)))}
            toast={toast}
          />
        ) : null}
        {view === 5 ? <Reports {...shared} /> : null}
      </div>
    </div>
  );
}

type Shared = {
  products: Product[];
  sales: Sale[];
  toast: () => void;
  go: (v: number) => void;
};

function Head({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) {
  return (
    <div className={o.head}>
      <div>
        <h3>{title}</h3>
        <p>{sub}</p>
      </div>
      {children ? <div className={o.headActions}>{children}</div> : null}
    </div>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3.5 8.5l5-5M4.5 3.5h4v4" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function OutletSelect({ value, onChange }: { value: Where; onChange: (v: Where) => void }) {
  return (
    <select className={o.chip} aria-label="Outlet" value={value} onChange={(e) => onChange(e.target.value as Where)}>
      <option value="all">All outlets</option>
      {OUTLETS.map((x) => (
        <option key={x.id} value={x.id}>
          {x.name}
        </option>
      ))}
    </select>
  );
}

/* ---------------- Overview: the "Sales overview" dashboard ---------------- */

function Overview({ products, sales, toast, go }: Shared) {
  const [at, setAt] = useState<Where>("all");
  const [range, setRange] = useState<"Daily" | "Weekly">("Daily");
  const [picked, setPicked] = useState<number | null>(null);

  const mine = sales.filter((s) => at === "all" || s.outlet === at);
  const base = OUTLETS.filter((x) => at === "all" || x.id === at).reduce((n, x) => n + x.todayBase, 0);
  const today = base + mine.reduce((n, s) => n + saleTotal(s), 0);
  const allToday = OUTLETS.reduce((n, x) => n + x.todayBase, 0) + sales.reduce((n, s) => n + saleTotal(s), 0);
  const items = ITEMS_SOLD_BEFORE + sales.reduce((n, s) => n + saleItems(s), 0);
  const orders = ORDERS_BEFORE + sales.length;
  const month = MONTH.before + allToday;
  const pct = Math.min(100, Math.round((month / MONTH.target) * 100));

  const low = products.flatMap((p) =>
    OUTLETS.filter((x) => status(p, x.id) !== "In stock").map((x) => ({ p, x, left: p.stock[x.id] })),
  );

  const bars =
    range === "Daily"
      ? [...DAYS, { label: "Today", total: allToday }]
      : [...WEEKS, { label: "This week", total: DAYS.slice(-6).reduce((n, d) => n + d.total, 0) + allToday }];
  const max = Math.max(...bars.map((b) => b.total));
  const peak = bars.reduce((best, b, i) => (b.total > bars[best].total ? i : best), 0);
  const shown = picked ?? peak;

  const sold = new Map<string, number>();
  sales.forEach((s) => s.lines.forEach((l) => sold.set(l.id, (sold.get(l.id) ?? 0) + l.qty)));
  const best = [...products]
    .map((p) => ({ p, qty: (sold.get(p.id) ?? 0) + (MONTH_SOLD[p.id] ?? 0) }))
    .sort((a, b) => b.qty * b.p.price - a.qty * a.p.price)
    .slice(0, 4);

  return (
    <>
      <Head title="Sales overview" sub="All 3 outlets and online · Updated just now">
        <span className={o.chip}>Today</span>
        <OutletSelect value={at} onChange={setAt} />
        <button type="button" className={o.dark} onClick={toast}>
          Export report <Arrow />
        </button>
      </Head>

      <div className={o.cards}>
        <div className={o.card} data-tone="accent">
          <span>Today&apos;s sales</span>
          <strong>{taka(today)}</strong>
          <small>
            <b>{at === "all" ? "All outlets" : outletName(at)}</b>
          </small>
        </div>
        <div className={o.card} data-tone="dark">
          <span>This month</span>
          <strong>{taka(month)}</strong>
          <i className={o.target} style={{ ["--p" as string]: `${pct}%` }} aria-hidden="true" />
          <small>
            Target {taka(MONTH.target)} <b>{pct}%</b>
          </small>
        </div>
        <div className={o.card}>
          <span>Items sold today</span>
          <strong>{items.toLocaleString("en-IN")}</strong>
          <small>
            {orders} orders · Average basket {taka(allToday / orders)}
          </small>
        </div>
        <button type="button" className={o.card} onClick={() => go(2)} aria-label={`Low-stock items: ${low.length}. Open inventory`}>
          <span>
            Low-stock items <em className={o.round}><Arrow /></em>
          </span>
          <strong data-bad={low.length > 0 || undefined}>{low.length}</strong>
          <small>Across all outlets</small>
        </button>
      </div>

      <div className={o.split}>
        <section className={o.box}>
          <div className={o.boxHead}>
            <div>
              <h4>{range === "Daily" ? "Sales, last 14 days" : "Sales, last 7 weeks"}</h4>
              <p>{range === "Daily" ? "Tap a bar to see its total" : "Weekly totals, all outlets"}</p>
            </div>
            <div className={o.seg} role="group" aria-label="Chart range">
              {(["Daily", "Weekly"] as const).map((r) => (
                <button key={r} type="button" aria-pressed={r === range} onClick={() => { setRange(r); setPicked(null); }}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className={o.chart}>
            {bars.map((b, i) => (
              <button
                key={b.label}
                type="button"
                className={o.bar}
                data-picked={i === shown || undefined}
                data-today={i === bars.length - 1 || undefined}
                style={{ ["--h" as string]: `${(b.total / max) * 100}%` }}
                onClick={() => setPicked(i)}
                aria-label={`${b.label}: ${taka(b.total)}`}
              >
                {i === shown ? <span className={o.tip}>{b.label} · {taka(b.total)}</span> : null}
                <i />
                <small>{b.label}</small>
              </button>
            ))}
          </div>
        </section>

        <section className={o.box}>
          <div className={o.boxHead}>
            <div>
              <h4>Where sales come from</h4>
              <p>This month so far</p>
            </div>
          </div>
          <div className={o.share} aria-hidden="true">
            {CHANNELS.map((c) => (
              <i key={c.name} style={{ flex: c.share, background: c.color, color: c.name === "Counter" || c.name === "Facebook" ? "#fff" : "#111" }}>
                {c.share}%
              </i>
            ))}
          </div>
          <ul className={o.list}>
            {CHANNELS.map((c) => (
              <li key={c.name}>
                <span>
                  <i style={{ background: c.color }} aria-hidden="true" />
                  {c.name}
                </span>
                <em>{c.share}%</em>
                <b>{taka(c.amount)}</b>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className={o.three}>
        <section className={o.box}>
          <div className={o.boxHead}>
            <h4>Best sellers</h4>
            <button type="button" className={o.link} onClick={() => go(5)}>See all</button>
          </div>
          <ul className={o.list}>
            {best.map(({ p, qty }) => (
              <li key={p.id}>
                <span>
                  <i className={o.thumb} style={{ background: p.tone }} aria-hidden="true">{initials(p.name)}</i>
                  <span>
                    {p.name}
                    <small>{p.category} · {qty} sold this month</small>
                  </span>
                </span>
                <b>{taka(qty * p.price)}</b>
              </li>
            ))}
          </ul>
        </section>

        <section className={o.box}>
          <div className={o.boxHead}>
            <div>
              <h4>Busy hours</h4>
              <p>Peak: Thursday and Friday, 5 – 9 pm</p>
            </div>
          </div>
          <div className={o.heat} aria-hidden="true">
            {BUSY.grid.map((row, r) => (
              <div key={r}>
                <small>{BUSY.hours[r]}</small>
                {row.map((v, d) => (
                  <i key={d} data-v={v} />
                ))}
              </div>
            ))}
            <div>
              <small />
              {BUSY.days.map((d) => (
                <small key={d}>{d}</small>
              ))}
            </div>
          </div>
        </section>

        <section className={o.box}>
          <div className={o.boxHead}>
            <h4>Running low</h4>
          </div>
          {low.length === 0 ? (
            <p className={o.muted}>Nothing is below its reorder level.</p>
          ) : (
            <ul className={o.list}>
              {low.slice(0, 4).map(({ p, x, left }) => (
                <li key={p.id + x.id}>
                  <span>
                    {p.name}
                    <small>{x.name}</small>
                  </span>
                  <b data-bad={left === 0 || undefined}>{left === 0 ? "Out" : `${left} left`}</b>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className={o.dark} data-wide onClick={() => go(2)}>
            Restock or transfer <Arrow />
          </button>
        </section>
      </div>
    </>
  );
}

/* ---------------- Register: the "New sale" POS screen ---------------- */

function Register({
  products,
  sales,
  toast,
  completeSale,
}: Shared & { completeSale: (cart: { id: string; qty: number }[], method: PaymentMethod) => Sale }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("All items");
  const [cart, setCart] = useState<{ id: string; qty: number }[]>([]);
  const [method, setMethod] = useState<PaymentMethod>("Cash");
  const [done, setDone] = useState<Sale | null>(null);
  const cartRef = useRef<HTMLElement>(null);

  const left = (p: Product) => p.stock[COUNTER.outlet] - (cart.find((c) => c.id === p.id)?.qty ?? 0);
  const add = (p: Product) => {
    if (left(p) <= 0) return;
    setDone(null);
    setCart((c) =>
      c.some((x) => x.id === p.id) ? c.map((x) => (x.id === p.id ? { ...x, qty: x.qty + 1 } : x)) : [...c, { id: p.id, qty: 1 }],
    );
  };
  const change = (id: string, d: number) =>
    setCart((c) => c.map((x) => (x.id === id ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0));

  const list = products.filter((p) => (cat === "All items" || p.category === cat) && matches(q, p.name, p.sku));
  const total = cart.reduce((n, c) => n + c.qty * products.find((p) => p.id === c.id)!.price, 0);
  const count = cart.reduce((n, c) => n + c.qty, 0);
  const counterToday = sales
    .filter((s) => s.id.startsWith(COUNTER.code))
    .reduce((n, s) => n + saleTotal(s), 0);

  return (
    <div className={o.register}>
      <div className={o.sell}>
        <Head
          title="New sale"
          sub={`${outletName(COUNTER.outlet)} · ${COUNTER.name} · Shift open since ${COUNTER.shiftSince}`}
        >
          <span className={o.today}>
            Today at this counter
            <b>{taka(counterToday)}</b>
          </span>
        </Head>
        <input
          type="search"
          className={o.searchBig}
          placeholder="Search or scan..."
          aria-label="Search products or scan a barcode"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className={o.cats} role="group" aria-label="Category">
          {["All items", ...CATEGORIES].map((c) => (
            <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)}>
              <span>{c}</span>
              <b>{c === "All items" ? products.length : products.filter((p) => p.category === c).length}</b>
            </button>
          ))}
        </div>
        <ul className={o.grid}>
          {list.map((p) => {
            const n = left(p);
            return (
              <li key={p.id} className={o.tile}>
                <div className={o.tileArt} style={{ background: p.tone }}>
                  <em data-low={n <= p.reorderAt || undefined}>{n <= p.reorderAt ? `${n} left` : `${n} in stock`}</em>
                  {initials(p.name)}
                </div>
                <b>{p.name}</b>
                <small>{p.variant}</small>
                <div className={o.tileFoot}>
                  <strong>{taka(p.price)}</strong>
                  <button type="button" onClick={() => add(p)} disabled={n <= 0} aria-label={`Add ${p.name} to sale`}>
                    +
                  </button>
                </div>
              </li>
            );
          })}
          {list.length === 0 ? <li className={o.muted}>No products match.</li> : null}
        </ul>
        {/* phones: the sale sits below the products, so offer a way down to it */}
        {count ? (
          <button
            type="button"
            className={o.jump}
            onClick={() => cartRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })}
          >
            View sale · {count} {count === 1 ? "item" : "items"} · {taka(total)}
          </button>
        ) : null}
      </div>

      <aside className={o.cart} aria-label="Current sale" ref={cartRef}>
        <div className={o.cartHead}>
          <div>
            <h4>Current sale</h4>
            <small>
              {COUNTER.code} · {count} {count === 1 ? "item" : "items"}
            </small>
          </div>
          <button type="button" className={o.round} onClick={() => setCart([])} aria-label="Clear sale">
            ✕
          </button>
        </div>
        <button type="button" className={o.addCustomer} onClick={toast}>
          + Add customer
        </button>

        {cart.length === 0 ? (
          <div className={o.empty}>
            {done ? (
              <>
                <b>Sale {done.id} completed</b>
                <span>
                  {taka(saleTotal(done))} by {done.method}. Stock updated.
                </span>
                <button type="button" className={o.link} onClick={toast}>
                  Print receipt
                </button>
              </>
            ) : (
              <>
                <b>No items yet</b>
                <span>Tap a product or scan a barcode to start the sale.</span>
              </>
            )}
          </div>
        ) : (
          <ul className={o.lines}>
            {cart.map((c) => {
              const p = products.find((x) => x.id === c.id)!;
              return (
                <li key={c.id}>
                  <span>
                    {p.name}
                    <small>{taka(p.price)} each</small>
                  </span>
                  <span className={o.qty}>
                    <button type="button" onClick={() => change(c.id, -1)} aria-label={`One less ${p.name}`}>−</button>
                    <b>{c.qty}</b>
                    <button type="button" onClick={() => add(p)} disabled={left(p) <= 0} aria-label={`One more ${p.name}`}>+</button>
                  </span>
                  <b>{taka(c.qty * p.price)}</b>
                </li>
              );
            })}
          </ul>
        )}

        <dl className={o.sum}>
          <div>
            <dt>Subtotal</dt>
            <dd>{taka(total)}</dd>
          </div>
          <div>
            <dt>Discount</dt>
            <dd>—</dd>
          </div>
          <div data-total>
            <dt>Total</dt>
            <dd>{taka(total)}</dd>
          </div>
        </dl>
        <div className={o.seg} data-full role="group" aria-label="Payment method">
          {PAYMENT_METHODS.map((m) => (
            <button key={m} type="button" aria-pressed={m === method} onClick={() => setMethod(m)}>
              {m}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={o.charge}
          disabled={cart.length === 0}
          onClick={() => {
            setDone(completeSale(cart, method));
            setCart([]);
          }}
        >
          Complete sale {taka(total)}
          <Arrow />
        </button>
      </aside>
    </div>
  );
}

/* ---------------- Inventory: the "Stock" table ---------------- */

function Inventory({
  products,
  toast,
  filter,
  setFilter,
}: Shared & { filter: "All stock" | Status; setFilter: (f: "All stock" | Status) => void }) {
  const [at, setAt] = useState<Where>("all");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All categories");
  const [open, setOpen] = useState<string | null>(null);

  const list = products.filter(
    (p) =>
      matches(q, p.name, p.sku) &&
      (cat === "All categories" || p.category === cat) &&
      (filter === "All stock" || status(p, at) === filter),
  );
  const item = products.find((p) => p.id === open);
  const value = products.reduce((n, p) => n + onHand(p, at) * p.cost, 0);
  const count = (s: Status) => products.filter((p) => status(p, at) === s).length;

  return (
    <>
      <Head title="Inventory" sub="Stock at every outlet, transfers and counts.">
        <OutletSelect value={at} onChange={setAt} />
        <button type="button" className={o.dark} onClick={toast}>
          + New
        </button>
        <button type="button" className={o.dark} onClick={toast}>
          Export <Arrow />
        </button>
      </Head>

      <div className={o.cards} data-six>
        <div className={o.card}>
          <span>Products in stock</span>
          <strong>{products.filter((p) => onHand(p, at) > 0).length}</strong>
        </div>
        <div className={o.card}>
          <span>Stock value at cost</span>
          <strong>{taka(value)}</strong>
        </div>
        <button type="button" className={o.card} aria-pressed={filter === "Low"} onClick={() => setFilter(filter === "Low" ? "All stock" : "Low")}>
          <span>
            Low <em className={o.round}><Arrow /></em>
          </span>
          <strong>{count("Low")}</strong>
        </button>
        <button type="button" className={o.card} aria-pressed={filter === "Out of stock"} onClick={() => setFilter(filter === "Out of stock" ? "All stock" : "Out of stock")}>
          <span>
            Out of stock <em className={o.round}><Arrow /></em>
          </span>
          <strong data-bad={count("Out of stock") > 0 || undefined}>{count("Out of stock")}</strong>
        </button>
      </div>

      <section className={o.box} data-flush>
        <div className={o.toolbar}>
          <input type="search" className={o.search} placeholder="Search name, SKU or barcode..." aria-label="Search stock" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={o.chip} aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)}>
            {["All categories", ...CATEGORIES].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select className={o.chip} aria-label="Stock level" value={filter} onChange={(e) => setFilter(e.target.value as "All stock" | Status)}>
            {["All stock", "In stock", "Low", "Out of stock"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className={o.scroll}>
          <Rows
            items={list}
            keyOf={(p) => p.id}
            label={(p) => `Open ${p.name}`}
            cols="minmax(11em, 2.4fr) repeat(3, minmax(4.5em, 1fr)) minmax(5em, 1fr) minmax(7em, 1fr) minmax(6em, 1fr)"
            head={["Product", ...OUTLETS.map((x) => x.name.replace(" Shop", "")), "On hand", "Status", "Value at cost"]}
            cells={(p) => [
              <span key="p" className={o.prod}>
                <i style={{ background: p.tone }} aria-hidden="true">{initials(p.name)}</i>
                <span>
                  {p.name}
                  <small>{p.category} · {p.sku}</small>
                </span>
              </span>,
              ...OUTLETS.map((x) => <span key={x.id} data-dim={(at !== "all" && at !== x.id) || undefined}>{p.stock[x.id]}</span>),
              onHand(p, at),
              <StatusPill key="s" s={status(p, at)} />,
              taka(onHand(p, at) * p.cost),
            ]}
            onOpen={(p) => setOpen(p.id)}
            empty="No products match these filters."
          />
        </div>
      </section>

      {item ? (
        <Drawer
          title={item.name}
          onClose={() => setOpen(null)}
          actions={
            <>
              <button type="button" className={o.ghost} onClick={toast}>Transfer stock</button>
              <button type="button" className={o.dark} onClick={toast}>Reorder</button>
            </>
          }
        >
          <Facts
            items={[
              ["SKU", item.sku],
              ["Variants", item.variant],
              ["Price", taka(item.price)],
              ["Cost", taka(item.cost)],
              ["Reorder at", `${item.reorderAt} per outlet`],
              ...OUTLETS.map((x): [string, ReactNode] => [x.name, <>{item.stock[x.id]} <StatusPill s={status(item, x.id)} /></>]),
            ]}
          />
        </Drawer>
      ) : null}
    </>
  );
}

function StatusPill({ s }: { s: Status }) {
  return (
    <b className={o.status} data-s={s === "In stock" ? "ok" : s === "Low" ? "low" : "out"}>
      {s}
    </b>
  );
}

/* ---------------- Outlets ---------------- */

function Outlets({ products, sales, toast }: Shared) {
  const [open, setOpen] = useState<OutletId | null>(null);
  const today = (id: OutletId) =>
    OUTLETS.find((x) => x.id === id)!.todayBase +
    sales.filter((s) => s.outlet === id).reduce((n, s) => n + saleTotal(s), 0);
  const units = (id: OutletId) => products.reduce((n, p) => n + p.stock[id], 0);
  const lowAt = (id: OutletId) => products.filter((p) => status(p, id) !== "In stock");
  const x = OUTLETS.find((y) => y.id === open);

  return (
    <>
      <Head title="Outlets" sub="Every shop, its sales today and its stock.">
        <button type="button" className={o.dark} onClick={toast}>
          + Add outlet
        </button>
      </Head>
      <ul className={o.outlets}>
        {OUTLETS.map((y) => (
          <li key={y.id}>
            <button type="button" className={o.box} onClick={() => setOpen(y.id)}>
              <span className={o.boxHead}>
                <span>
                  <h4>{y.name}</h4>
                  <p>{y.area} · {y.counters} counters · Open since {y.openSince}</p>
                </span>
                <em className={o.round}><Arrow /></em>
              </span>
              <span className={o.stats}>
                <span>Sales today<b>{taka(today(y.id))}</b></span>
                <span>Units in stock<b>{units(y.id).toLocaleString("en-IN")}</b></span>
                <span>Low or out<b data-bad={lowAt(y.id).length > 0 || undefined}>{lowAt(y.id).length}</b></span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {x ? (
        <Drawer
          title={x.name}
          onClose={() => setOpen(null)}
          actions={<button type="button" className={o.dark} onClick={toast}>Transfer stock</button>}
        >
          <Facts
            items={[
              ["Area", x.area],
              ["Counters", x.counters],
              ["Sales today", taka(today(x.id))],
              ["Units in stock", units(x.id)],
            ]}
          />
          <h5 className={o.sub}>Low or out of stock</h5>
          <ul className={o.list}>
            {lowAt(x.id).map((p) => (
              <li key={p.id}>
                <span>{p.name}</span>
                <b data-bad={p.stock[x.id] === 0 || undefined}>{p.stock[x.id] === 0 ? "Out" : `${p.stock[x.id]} left`}</b>
              </li>
            ))}
            {lowAt(x.id).length === 0 ? <li className={o.muted}>Nothing is below its reorder level.</li> : null}
          </ul>
        </Drawer>
      ) : null}
    </>
  );
}

/* ---------------- Suppliers ---------------- */

function Suppliers({
  suppliers,
  pay,
  toast,
}: {
  suppliers: typeof SUPPLIERS;
  pay: (name: string) => void;
  toast: () => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const s = suppliers.find((x) => x.name === open);
  const due = suppliers.reduce((n, x) => n + x.due, 0);

  return (
    <>
      <Head title="Suppliers" sub={`${suppliers.length} suppliers · ${taka(due)} due in total`}>
        <button type="button" className={o.dark} onClick={toast}>
          + Purchase order
        </button>
      </Head>
      <section className={o.box} data-flush>
        <div className={o.scroll}>
          <Rows
            items={suppliers}
            keyOf={(x) => x.name}
            label={(x) => `Open ${x.name}`}
            cols="minmax(10em, 1.6fr) minmax(10em, 1.8fr) minmax(6em, 1fr) minmax(6em, 1fr) minmax(6em, 1fr)"
            head={["Supplier", "Supplies", "Last order", "Due", "Status"]}
            cells={(x) => [
              <b key="n">{x.name}</b>,
              x.supplies,
              x.lastOrder,
              taka(x.due),
              <b key="s" className={o.status} data-s={x.due ? "low" : "ok"}>{x.due ? "Due" : "Paid"}</b>,
            ]}
            onOpen={(x) => setOpen(x.name)}
          />
        </div>
      </section>

      {s ? (
        <Drawer
          title={s.name}
          onClose={() => setOpen(null)}
          actions={
            <>
              <button type="button" className={o.ghost} onClick={toast}>New purchase order</button>
              {s.due ? (
                <button type="button" className={o.dark} onClick={() => pay(s.name)}>
                  Record payment {taka(s.due)}
                </button>
              ) : null}
            </>
          }
        >
          <Facts
            items={[
              ["Supplies", s.supplies],
              ["Phone", s.phone],
              ["Last order", s.lastOrder],
              ["Due", s.due ? taka(s.due) : "Nothing due"],
            ]}
          />
        </Drawer>
      ) : null}
    </>
  );
}

/* ---------------- Reports ---------------- */

function Reports({ products, sales, toast }: Shared) {
  const [open, setOpen] = useState<string | null>(null);
  const price = (id: string) => products.find((p) => p.id === id)!;
  const revenue = sales.reduce((n, s) => n + saleTotal(s), 0);
  const profit = sales.reduce((n, s) => n + s.lines.reduce((m, l) => m + l.qty * (l.price - price(l.id).cost), 0), 0);
  const sale = sales.find((s) => s.id === open);

  return (
    <>
      <Head title="Reports" sub="Today's sales, profit and payments.">
        <span className={o.chip}>Today</span>
        <button type="button" className={o.dark} onClick={toast}>
          Export <Arrow />
        </button>
      </Head>

      <div className={o.cards}>
        <div className={o.card}>
          <span>Sales listed below</span>
          <strong>{taka(revenue)}</strong>
          <small>{sales.length} sales</small>
        </div>
        <div className={o.card}>
          <span>Gross profit</span>
          <strong>{taka(profit)}</strong>
          <small>{revenue ? Math.round((profit / revenue) * 100) : 0}% margin</small>
        </div>
        {PAYMENT_METHODS.slice(0, 2).map((m) => (
          <div key={m} className={o.card}>
            <span>Paid by {m}</span>
            <strong>{taka(sales.filter((s) => s.method === m).reduce((n, s) => n + saleTotal(s), 0))}</strong>
            <small>{sales.filter((s) => s.method === m).length} sales</small>
          </div>
        ))}
      </div>

      <section className={o.box} data-flush>
        <div className={o.toolbar}>
          <h4>Sales today</h4>
        </div>
        <div className={o.scroll}>
          <Rows
            items={sales}
            keyOf={(s) => s.id}
            label={(s) => `Open sale ${s.id}`}
            cols="minmax(5em, 0.8fr) minmax(8em, 1.2fr) minmax(9em, 1.4fr) minmax(5em, 0.8fr) minmax(5em, 0.8fr) minmax(6em, 1fr)"
            head={["Time", "Sale", "Outlet", "Items", "Paid by", "Total"]}
            cells={(s) => [s.time, s.id, outletName(s.outlet), saleItems(s), s.method, <b key="t">{taka(saleTotal(s))}</b>]}
            onOpen={(s) => setOpen(s.id)}
          />
        </div>
      </section>

      {sale ? (
        <Drawer
          title={`Sale ${sale.id}`}
          onClose={() => setOpen(null)}
          actions={<button type="button" className={o.dark} onClick={toast}>Print receipt</button>}
        >
          <Facts items={[["Time", sale.time], ["Outlet", outletName(sale.outlet)], ["Paid by", sale.method]]} />
          <ul className={o.list}>
            {sale.lines.map((l) => (
              <li key={l.id}>
                <span>
                  {price(l.id).name}
                  <small>{l.qty} × {taka(l.price)}</small>
                </span>
                <b>{taka(l.qty * l.price)}</b>
              </li>
            ))}
          </ul>
          <Facts items={[["Total", taka(saleTotal(sale))]]} />
        </Drawer>
      ) : null}
    </>
  );
}
