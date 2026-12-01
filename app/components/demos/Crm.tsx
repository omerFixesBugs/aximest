"use client";

import { useState } from "react";
import styles from "../ProductDemo.module.css";
import { Badge, Btn, Drawer, Facts, Hit, Kpis, Rows, Search, ViewHead, matches, money, type DemoProps } from "./kit";
import { CONTACTS, DEALS, OWNERS, SEQUENCES, STAGES, TASKS } from "./data/crm";

export default function Crm({ on, view, toast }: DemoProps) {
  const [deals, setDeals] = useState(DEALS);
  const [tasks, setTasks] = useState(TASKS);
  const [open, setOpen] = useState<string | null>(null);
  const [contact, setContact] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const deal = deals.find((d) => d.company === open);
  const person = CONTACTS.find((c) => c.name === contact);
  const advance = (company: string) =>
    setDeals((all) =>
      all.map((d) =>
        d.company === company && d.stage !== "Won"
          ? { ...d, stage: STAGES[STAGES.indexOf(d.stage) + 1] }
          : d,
      ),
    );
  const pipeline = deals.filter((d) => d.stage !== "Won").reduce((s, d) => s + d.value, 0);

  return (
    <>
      {view === 0 ? (
        <>
          <Kpis
            on={on}
            items={[
              { label: "Open pipeline", to: 1240000, prefix: "$", note: "86 deals in play" },
              { label: "Win rate", to: 32, suffix: "%", note: "+6 pts this quarter" },
              { label: "Follow-ups sent by AI", to: 418, note: "This month" },
            ]}
          />
          <div className={styles.board}>
            {STAGES.map((stage, s) => {
              const list = deals.filter((d) => d.stage === stage);
              return (
                <div key={stage} className={styles.panel}>
                  <span className={styles.panelTitle}>
                    {stage} <i>{list.length}</i>
                  </span>
                  <ul className={styles.deals}>
                    {list.map((d, i) => (
                      <li
                        key={d.company}
                        style={{ ["--d" as string]: `${0.15 + (s * 3 + i) * 0.06}s` }}
                        data-won={stage === "Won" || undefined}
                      >
                        <b>{d.company}</b>
                        <span>
                          {money(d.value)}
                          <i>{d.owner}</i>
                        </span>
                        <Hit label={`Open deal: ${d.company}`} onClick={() => setOpen(d.company)} />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </>
      ) : null}

      {view === 1 ? (
        <>
          <ViewHead title="Contacts">
            <Search label="Search contacts" value={q} onChange={setQ} />
          </ViewHead>
          <Rows
            items={CONTACTS.filter((c) => matches(q, c.name, c.company, c.role))}
            keyOf={(c) => c.name}
            label={(c) => `Open ${c.name}`}
            cols="1.2fr 1.6fr 1.4fr 1.2fr"
            head={["Name", "Company", "Role", "Last touch"]}
            cells={(c) => [c.name, c.company, c.role, c.last]}
            onOpen={(c) => setContact(c.name)}
          />
        </>
      ) : null}

      {view === 2 ? (
        <>
          <ViewHead title="Companies" />
          <Rows
            items={deals}
            keyOf={(d) => d.company}
            label={(d) => `Open deal: ${d.company}`}
            cols="2fr 1fr 1fr auto"
            head={["Company", "Stage", "Deal value", "Owner"]}
            cells={(d) => [d.company, <Badge key="s" tone={d.stage === "Won" ? "good" : undefined}>{d.stage}</Badge>, money(d.value), d.owner]}
            onOpen={(d) => setOpen(d.company)}
          />
        </>
      ) : null}

      {view === 3 ? (
        <>
          <ViewHead title="Tasks">
            <Badge>{tasks.filter((t) => !t.done).length} open</Badge>
          </ViewHead>
          <ul className={styles.checks}>
            {tasks.map((t) => (
              <li key={t.text}>
                <label>
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() => setTasks((all) => all.map((x) => (x.text === t.text ? { ...x, done: !x.done } : x)))}
                  />
                  <span data-done={t.done || undefined}>{t.text}</span>
                </label>
                <em>{t.due}</em>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {view === 4 ? (
        <>
          <ViewHead title="Sequences">
            <Btn onClick={toast}>New sequence</Btn>
          </ViewHead>
          <Rows
            items={SEQUENCES}
            keyOf={(s) => s.name}
            cols="2fr 1fr 1fr 1fr"
            head={["Sequence", "Steps", "Active", "Reply rate"]}
            cells={(s) => [s.name, s.steps, s.active, s.replies]}
          />
        </>
      ) : null}

      {view === 5 ? (
        <>
          <ViewHead title="Reports">
            <Btn onClick={toast}>Export</Btn>
          </ViewHead>
          <Rows
            items={Object.entries(OWNERS)}
            keyOf={([k]) => k}
            cols="2fr 1fr 1fr"
            head={["Owner", "Open deals", "Won"]}
            cells={([k, name]) => [
              name,
              money(deals.filter((d) => d.owner === k && d.stage !== "Won").reduce((s, d) => s + d.value, 0)),
              money(deals.filter((d) => d.owner === k && d.stage === "Won").reduce((s, d) => s + d.value, 0)),
            ]}
          />
          <Facts items={[["Open pipeline in this sample", money(pipeline)]]} />
        </>
      ) : null}

      {deal ? (
        <Drawer
          title={deal.company}
          onClose={() => setOpen(null)}
          actions={
            <>
              <Btn onClick={toast}>Send follow-up</Btn>
              {deal.stage !== "Won" ? (
                <Btn primary onClick={() => advance(deal.company)}>
                  Move to {STAGES[STAGES.indexOf(deal.stage) + 1]}
                </Btn>
              ) : null}
            </>
          }
        >
          <Facts
            items={[
              ["Stage", <Badge key="s" tone={deal.stage === "Won" ? "good" : undefined}>{deal.stage}</Badge>],
              ["Value", money(deal.value)],
              ["Owner", OWNERS[deal.owner]],
              ["Next step", deal.next],
            ]}
          />
        </Drawer>
      ) : null}

      {person ? (
        <Drawer title={person.name} onClose={() => setContact(null)} actions={<Btn onClick={toast}>Send email</Btn>}>
          <Facts items={[["Company", person.company], ["Role", person.role], ["Last touch", person.last]]} />
        </Drawer>
      ) : null}
    </>
  );
}
