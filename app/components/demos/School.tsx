"use client";

// Jantrik School: a sample interface. Rebuild this file from the real screens
// once they are in design-refs/jantrik-school/; the data file stays as is.

import { useState } from "react";
import styles from "../ProductDemo.module.css";
import { Badge, Btn, Drawer, Facts, Kpis, Pills, Rows, Search, ViewHead, matches, taka, type DemoProps } from "./kit";
import { ATTENDANCE, CLASSES, FEES, MARKS, SCHOOL, STUDENTS, SUBJECTS, type ClassName } from "./data/school";

// Bangladesh school grading: mark floor, letter, grade point
const SCALE: [number, string, number][] = [
  [80, "A+", 5], [70, "A", 4], [60, "A-", 3.5], [50, "B", 3], [40, "C", 2], [33, "D", 1], [0, "F", 0],
];
const grade = (m: number) => SCALE.find(([floor]) => m >= floor)!;
const gpa = (marks: number[]) =>
  marks.some((m) => m < 33) ? 0 : marks.reduce((n, m) => n + grade(m)[2], 0) / marks.length;
const gpaLetter = (g: number) => (g === 0 ? "F" : SCALE.find(([, , p]) => g >= p)![1]);

export default function School({ on, view, toast }: DemoProps) {
  const [fees, setFees] = useState(FEES);
  const [present, setPresent] = useState(ATTENDANCE);
  const [q, setQ] = useState("");
  const [cls, setCls] = useState<"All classes" | ClassName>("All classes");
  const [feeShow, setFeeShow] = useState<"All" | "Paid" | "Due">("All");
  const [examCls, setExamCls] = useState<ClassName>("Class 8");
  const [student, setStudent] = useState<string | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);

  const collected = SCHOOL.feesBefore + fees.filter((f) => f.paid).reduce((n, f) => n + f.amount, 0);
  const due = fees.filter((f) => !f.paid);
  const names = Object.keys(present);
  const here = names.filter((n) => present[n]).length;
  const pct = Math.round((here / names.length) * 100);
  const profile = STUDENTS.find((s) => s.name === student);
  const pay = (id: string) => setFees((all) => all.map((f) => (f.id === id ? { ...f, paid: true, method: "Cash" } : f)));

  return (
    <>
      {view === 0 ? (
        <>
          <Kpis
            on={on}
            items={[
              { label: "Total students", to: SCHOOL.totalStudents, note: "All classes" },
              { label: "Fees collected", to: collected, prefix: "৳", note: "This month" },
              { label: "Attendance today", to: pct, suffix: "%", note: "Class 8, section A" },
            ]}
          />
          <div className={styles.panels} data-keep>
            <div className={styles.panel}>
              <span className={styles.panelTitle}>Fees due this month</span>
              <Rows
                items={due}
                keyOf={(f) => f.id}
                cols="2fr 1fr auto"
                cells={(f) => [f.student, taka(f.amount), <Btn key="p" onClick={() => pay(f.id)}>Mark as paid</Btn>]}
                empty="Every fee is paid."
              />
            </div>
            <div className={styles.panel}>
              <span className={styles.panelTitle}>Latest payments</span>
              <Rows
                items={fees.filter((f) => f.paid)}
                keyOf={(f) => f.id}
                cols="2fr 1fr auto"
                cells={(f) => [f.student, taka(f.amount), <Badge key="m" tone="good">{f.method}</Badge>]}
              />
            </div>
          </div>
        </>
      ) : null}

      {view === 1 ? (
        <>
          <ViewHead title="Students">
            <Search label="Search students" value={q} onChange={setQ} />
            <Pills label="Class" options={["All classes", ...CLASSES] as const} value={cls} onChange={setCls} />
          </ViewHead>
          <Rows
            items={STUDENTS.filter((s) => (cls === "All classes" || s.cls === cls) && matches(q, s.name, s.guardian))}
            keyOf={(s) => s.name}
            label={(s) => `Open profile: ${s.name}`}
            cols="3em 2fr 1fr 1.4fr auto"
            head={["Roll", "Name", "Class", "Guardian", "Fees"]}
            cells={(s) => {
              const owes = fees.some((f) => f.student === s.name && !f.paid);
              return [s.roll, s.name, `${s.cls}-${s.section}`, s.guardian, <Badge key="f" tone={owes ? "warn" : "good"}>{owes ? "Due" : "Paid"}</Badge>];
            }}
            onOpen={(s) => setStudent(s.name)}
          />
        </>
      ) : null}

      {view === 2 ? (
        <>
          <ViewHead title="Fees">
            <Pills label="Show fees" options={["All", "Paid", "Due"] as const} value={feeShow} onChange={setFeeShow} />
          </ViewHead>
          <Rows
            items={fees.filter((f) => feeShow === "All" || f.paid === (feeShow === "Paid"))}
            keyOf={(f) => f.id}
            cols="1.6fr 1fr 1.6fr 1fr auto"
            head={["Student", "Class", "For", "Amount", "Status"]}
            cells={(f) => [
              f.student,
              f.cls,
              f.item,
              taka(f.amount),
              f.paid ? (
                <Badge key="s" tone="good">Paid · {f.method}</Badge>
              ) : (
                <Btn key="s" onClick={() => pay(f.id)}>Mark as paid</Btn>
              ),
            ]}
          />
          <Facts items={[["Still due", taka(due.reduce((n, f) => n + f.amount, 0))]]} />
        </>
      ) : null}

      {view === 3 ? (
        <>
          <ViewHead title="Half-yearly results">
            <Pills label="Class" options={CLASSES} value={examCls} onChange={setExamCls} />
          </ViewHead>
          <Rows
            items={STUDENTS.filter((s) => s.cls === examCls)}
            keyOf={(s) => s.name}
            label={(s) => `Open marksheet: ${s.name}`}
            cols="3em 2fr 1fr 1fr 1fr"
            head={["Roll", "Name", "Total", "GPA", "Grade"]}
            cells={(s) => {
              const m = MARKS[s.name];
              const g = gpa(m);
              return [s.roll, s.name, m.reduce((n, x) => n + x, 0), g.toFixed(2), <Badge key="g" tone={g === 0 ? "bad" : g >= 4 ? "good" : undefined}>{gpaLetter(g)}</Badge>];
            }}
            onOpen={(s) => setSheet(s.name)}
          />
        </>
      ) : null}

      {view === 4 ? (
        <>
          <ViewHead title={`Attendance today · ${here} of ${names.length} present`}>
            <Btn onClick={toast}>Send absence SMS</Btn>
          </ViewHead>
          <Rows
            items={names}
            keyOf={(n) => n}
            cols="2fr 1fr auto"
            head={["Class 8, section A", "Device", ""]}
            cells={(n) => [
              n,
              present[n] ? "Card, 7:52" : "—",
              <button
                key="t"
                type="button"
                role="switch"
                aria-checked={present[n]}
                aria-label={`${n} present`}
                className={styles.switch}
                onClick={() => setPresent((p) => ({ ...p, [n]: !p[n] }))}
              >
                {present[n] ? "Present" : "Absent"}
              </button>,
            ]}
          />
        </>
      ) : null}

      {profile ? (
        <Drawer title={profile.name} onClose={() => setStudent(null)} actions={<Btn onClick={toast}>SMS guardian</Btn>}>
          <Facts
            items={[
              ["Class", `${profile.cls}, section ${profile.section}`],
              ["Roll", profile.roll],
              ["Guardian", profile.guardian],
              ["Phone", profile.phone],
              ["Admitted", profile.admitted],
              ["Half-yearly GPA", gpa(MARKS[profile.name]).toFixed(2)],
              ["Fees due", taka(fees.filter((f) => f.student === profile.name && !f.paid).reduce((n, f) => n + f.amount, 0))],
            ]}
          />
        </Drawer>
      ) : null}

      {sheet ? (
        <Drawer title={`Marksheet · ${sheet}`} onClose={() => setSheet(null)} actions={<Btn onClick={toast}>Print marksheet</Btn>}>
          <Rows
            items={SUBJECTS.map((s, i) => ({ s, m: MARKS[sheet][i] }))}
            keyOf={(r) => r.s}
            cols="2fr 3em auto"
            head={["Subject", "Marks", "Grade"]}
            cells={(r) => [r.s, r.m, grade(r.m)[1]]}
          />
          <Facts items={[["GPA", `${gpa(MARKS[sheet]).toFixed(2)} (${gpaLetter(gpa(MARKS[sheet]))})`]]} />
        </Drawer>
      ) : null}
    </>
  );
}
