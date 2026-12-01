"use client";

import { useState } from "react";
import styles from "../ProductDemo.module.css";
import { Badge, Btn, Drawer, Facts, Hit, Kpis, Pills, Rows, ViewHead, type DemoProps } from "./kit";
import { ACCOUNTS, ALERTS, PRODUCTS, REGIONS, SOURCES } from "./data/pulse";

const REGION_OPTIONS = ["All", ...REGIONS.map((r) => r.name)];

export default function Pulse({ on, view, go, toast }: DemoProps) {
  const [region, setRegion] = useState("All");
  const [open, setOpen] = useState<string | null>(null);
  const [alerts, setAlerts] = useState(ALERTS);

  const accounts = ACCOUNTS.filter((a) => region === "All" || a.region === region);
  const account = ACCOUNTS.find((a) => a.name === open);
  const rows = (list: typeof ACCOUNTS) => (
    <Rows
      items={list}
      keyOf={(a) => a.name}
      label={(a) => `Open ${a.name}`}
      cols="2fr 1fr 1fr auto"
      head={["Account", "Region", "Revenue", ""]}
      cells={(a) => [a.name, a.region, a.value, <em key="c" data-down={a.change.startsWith("-") || undefined}>{a.change}</em>]}
      onOpen={(a) => setOpen(a.name)}
    />
  );

  return (
    <>
      {view === 0 ? (
        <>
          <Kpis
            on={on}
            items={[
              { label: "Gross margin", to: 42, suffix: "%", note: "Updated 2 min ago" },
              { label: "Active customers", to: 3912, note: "+214 this month" },
              { label: "Data sources connected", to: 11, note: "ERP, POS, ads, bank" },
            ]}
          />
          <Pills label="Filter by region" options={REGION_OPTIONS} value={region} onChange={setRegion} />
          <div className={styles.panels}>
            <div className={styles.panel}>
              <span className={styles.panelTitle}>Revenue by region, this quarter</span>
              <div className={styles.bars}>
                {REGIONS.map((r, i) => (
                  <div
                    key={r.name}
                    data-dim={(region !== "All" && region !== r.name) || undefined}
                    style={{
                      ["--v" as string]: r.value / 100,
                      ["--d" as string]: `${0.2 + i * 0.08}s`,
                    }}
                  >
                    <i />
                    <span>{r.name}</span>
                    <Hit
                      label={`Show ${r.name}`}
                      onClick={() => setRegion((cur) => (cur === r.name ? "All" : r.name))}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.panel}>
              <span className={styles.panelTitle}>
                Top accounts{region === "All" ? "" : `, ${region}`}
              </span>
              <ul className={styles.table}>
                {accounts.slice(0, 5).map((a) => (
                  <li key={a.name}>
                    <span>{a.name}</span>
                    <b>{a.value}</b>
                    <em data-down={a.change.startsWith("-") || undefined}>{a.change}</em>
                    <Hit label={`Open ${a.name}`} onClick={() => setOpen(a.name)} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      ) : null}

      {view === 1 ? (
        <>
          <ViewHead title="Regions" />
          <Rows
            items={REGIONS}
            keyOf={(r) => r.name}
            label={(r) => `Show accounts in ${r.name}`}
            cols="2fr 1fr 1fr"
            head={["Region", "Sales index", "Accounts"]}
            cells={(r) => [r.name, r.value, ACCOUNTS.filter((a) => a.region === r.name).length]}
            onOpen={(r) => {
              // the region's accounts, on the Customers view
              setRegion(r.name);
              go(3);
            }}
          />
        </>
      ) : null}

      {view === 2 ? (
        <>
          <ViewHead title="Products" />
          <Rows
            items={PRODUCTS}
            keyOf={(p) => p.name}
            cols="2fr 1fr 1fr auto"
            head={["Product line", "Revenue", "Margin", ""]}
            cells={(p) => [p.name, p.revenue, p.margin, <em key="c">{p.change}</em>]}
          />
        </>
      ) : null}

      {view === 3 ? (
        <>
          <ViewHead title="Customers">
            <Pills label="Filter by region" options={REGION_OPTIONS} value={region} onChange={setRegion} />
          </ViewHead>
          {rows(accounts)}
        </>
      ) : null}

      {view === 4 ? (
        <>
          <ViewHead title="Data sources">
            <Btn onClick={toast}>Connect a source</Btn>
          </ViewHead>
          <Rows
            items={SOURCES}
            keyOf={(s) => s.name}
            cols="1.4fr 2fr 1fr auto"
            head={["Source", "Brings in", "Last sync", ""]}
            cells={(s) => [s.name, s.kind, s.synced, <Btn key="s" onClick={toast}>Sync now</Btn>]}
          />
        </>
      ) : null}

      {view === 5 ? (
        <>
          <ViewHead title="Alerts">
            <Badge>{alerts.filter((a) => !a.read).length} new</Badge>
          </ViewHead>
          <Rows
            items={alerts}
            keyOf={(a) => a.text}
            cols="2fr 1fr auto"
            cells={(a) => [
              a.read ? a.text : <b key="t">{a.text}</b>,
              a.when,
              a.read ? (
                <Badge key="r">Read</Badge>
              ) : (
                <Btn key="r" onClick={() => setAlerts((all) => all.map((x) => (x.text === a.text ? { ...x, read: true } : x)))}>
                  Mark as read
                </Btn>
              ),
            ]}
          />
        </>
      ) : null}

      {account ? (
        <Drawer title={account.name} onClose={() => setOpen(null)} actions={<Btn onClick={toast}>Export</Btn>}>
          <Facts
            items={[
              ["Region", account.region],
              ["Revenue this quarter", account.value],
              ["Change", account.change],
              ["Orders", account.orders],
              ["Main product line", account.product],
            ]}
          />
        </Drawer>
      ) : null}
    </>
  );
}
