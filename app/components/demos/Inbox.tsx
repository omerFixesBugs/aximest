"use client";

import { useEffect, useState } from "react";
import styles from "../ProductDemo.module.css";
import { Btn, Hit, Kpis, Pills, Rows, ViewHead, useReducedMotion, type DemoProps } from "./kit";
import { MAIL, RULES, STATS, type Folder } from "./data/inbox";

// view 0 is the whole support inbox, as before; the next three are its folders
const FOLDERS: (Folder | null)[] = [null, "Sales", "Billing", "Escalated"];
const SHOW = ["All", "Needs approval", "Answered"] as const;

export default function Inbox({ on, view, toast }: DemoProps) {
  const reduced = useReducedMotion();
  const [mail, setMail] = useState(MAIL);
  const [show, setShow] = useState<(typeof SHOW)[number]>("All");
  const [picked, setPicked] = useState("m3");
  const [rules, setRules] = useState(RULES);
  const [typed, setTyped] = useState(0);

  const folder = FOLDERS[view];
  const list = mail.filter(
    (m) =>
      (!folder || m.folder === folder) &&
      (show === "All" ||
        (show === "Needs approval") === m.needsApproval),
  );
  const current = list.find((m) => m.id === picked) ?? list[0];
  const reply = current?.reply ?? "";

  // the agent "writes" the picked email's draft each time it comes up
  useEffect(() => {
    if (!on || reduced || view > 3) return;
    let n = 0;
    const id = window.setInterval(() => {
      n += 2;
      setTyped(Math.min(n, reply.length));
      if (n >= reply.length) window.clearInterval(id);
    }, 28);
    return () => {
      window.clearInterval(id);
      setTyped(0);
    };
  }, [on, reduced, reply, view]);

  const approve = (id: string) =>
    setMail((all) => all.map((m) => (m.id === id ? { ...m, needsApproval: false, status: "Answered" } : m)));

  if (view === 4)
    return (
      <>
        <ViewHead title="Rules" />
        <Rows
          items={rules}
          keyOf={(r) => r.name}
          cols="1fr auto"
          cells={(r) => [
            r.name,
            <button
              key="t"
              type="button"
              role="switch"
              aria-checked={r.on}
              aria-label={r.name}
              className={styles.switch}
              onClick={() => setRules((all) => all.map((x) => (x.name === r.name ? { ...x, on: !x.on } : x)))}
            >
              {r.on ? "On" : "Off"}
            </button>,
          ]}
        />
      </>
    );

  if (view === 5)
    return (
      <>
        <Kpis
          on={on}
          items={[
            { label: "Emails this week", to: 1648, note: "All inboxes" },
            { label: "Answered by AI", to: 71, suffix: "%", note: "The rest routed to a person" },
            { label: "Average first reply", to: 2, suffix: " min", note: "Was 6 hours" },
          ]}
        />
        <ViewHead title="By topic">
          <Btn onClick={toast}>Export</Btn>
        </ViewHead>
        <Rows items={STATS} keyOf={(s) => s.name} cols="2fr 1fr 1fr" head={["Topic", "Emails", "Handled by AI"]} cells={(s) => [s.name, s.count, s.ai]} />
      </>
    );

  return (
    <>
      {view === 0 ? (
        <Kpis
          on={on}
          items={[
            { label: "Emails today", to: 248, note: "Support and sales inboxes" },
            { label: "Answered by AI", to: 71, suffix: "%", note: "The rest routed to a person" },
            { label: "First reply", to: 2, suffix: " min", note: "Was 6 hours" },
          ]}
        />
      ) : null}
      <Pills label="Show emails" options={SHOW} value={show} onChange={setShow} />
      <div className={styles.panels} data-flip data-keep>
        <div className={styles.panel}>
          <span className={styles.panelTitle}>{folder ?? "Inbox"}</span>
          <ul className={styles.mail}>
            {list.length === 0 ? <li>Nothing here.</li> : null}
            {list.map((m) => (
              <li key={m.id} data-active={m.id === current?.id || undefined}>
                <b>{m.from}</b>
                <span>{m.subject}</span>
                <span className={styles.mailMeta}>
                  <b className={styles.tag}>{m.tag}</b>
                  <em>{m.status}</em>
                </span>
                <Hit label={`Open email from ${m.from}: ${m.subject}`} onClick={() => setPicked(m.id)} />
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.panel}>
          <span className={styles.panelTitle}>
            {current?.needsApproval ? "Draft reply, written by AI" : "Reply sent"}
          </span>
          <p className={styles.reply} aria-live="off">
            {reduced || !on ? reply : reply.slice(0, typed)}
            {current?.needsApproval ? <i className={styles.caret} /> : null}
          </p>
          {current ? (
            <div className={styles.replyActions}>
              {current.facts.map((f) => (
                <span key={f}>{f}</span>
              ))}
              {current.needsApproval ? (
                <button type="button" data-send onClick={() => approve(current.id)}>
                  Approve
                </button>
              ) : (
                <span data-done>Answered</span>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
