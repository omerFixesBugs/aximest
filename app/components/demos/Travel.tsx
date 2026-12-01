"use client";

import { useState } from "react";
import styles from "../ProductDemo.module.css";
import { Badge, Btn, Drawer, Facts, Hit, Kpis, Pills, Rows, ViewHead, taka, type DemoProps } from "./kit";
import { BEFORE, BOOKINGS, INVOICES, LEADS, STAGES } from "./data/travel";

export default function Travel({ on, view, toast }: DemoProps) {
  const [leads, setLeads] = useState(LEADS);
  const [invoices, setInvoices] = useState(INVOICES);
  const [show, setShow] = useState<"All" | "Paid" | "Due">("All");
  const [lead, setLead] = useState<string | null>(null);
  const [booking, setBooking] = useState<string | null>(null);

  const advance = (id: string) =>
    setLeads((all) =>
      all.map((l) => (l.id === id && l.stage !== "Confirmed" ? { ...l, stage: STAGES[STAGES.indexOf(l.stage) + 1] } : l)),
    );
  const dues = invoices.filter((i) => !i.paid).reduce((n, i) => n + i.amount, 0);
  const openLead = leads.find((l) => l.id === lead);
  const openBooking = BOOKINGS.find((b) => b.id === booking);
  const bookingRows = (
    <Rows
      items={BOOKINGS}
      keyOf={(b) => b.id}
      label={(b) => `Open booking ${b.id}`}
      cols="5em 1.4fr 2fr 1fr auto"
      head={["Booking", "Client", "Package", "Dates", "Payment"]}
      cells={(b) => [
        b.id,
        b.client,
        b.pkg,
        b.dates,
        <Badge key="p" tone={b.paid >= b.amount ? "good" : "warn"}>{b.paid >= b.amount ? "Paid" : "Part paid"}</Badge>,
      ]}
      onOpen={(b) => setBooking(b.id)}
    />
  );

  return (
    <>
      {view === 0 ? (
        <>
          <Kpis
            on={on}
            items={[
              { label: "New leads", to: BEFORE.newLeads + leads.filter((l) => l.stage === "New").length, note: "This month" },
              { label: "Confirmed bookings", to: BEFORE.confirmed + leads.filter((l) => l.stage === "Confirmed").length, note: "This month" },
              { label: "Outstanding dues", to: dues, prefix: "৳", note: `${invoices.filter((i) => !i.paid).length} invoices` },
            ]}
          />
          <div className={styles.panel}>
            <span className={styles.panelTitle}>Upcoming departures</span>
            {bookingRows}
          </div>
        </>
      ) : null}

      {view === 1 ? (
        <>
          <ViewHead title="Leads">
            <Btn onClick={toast}>Add lead</Btn>
          </ViewHead>
          <div className={styles.board}>
            {STAGES.map((stage) => {
              const list = leads.filter((l) => l.stage === stage);
              return (
                <div key={stage} className={styles.panel}>
                  <span className={styles.panelTitle}>
                    {stage} <i>{list.length}</i>
                  </span>
                  <ul className={styles.deals} data-live>
                    {list.map((l) => (
                      <li key={l.id} data-won={stage === "Confirmed" || undefined}>
                        <b>{l.name}</b>
                        <span>{taka(l.value)}</span>
                        <small className={styles.dealTrip}>
                          {l.trip} · {l.pax} {l.pax === 1 ? "traveller" : "travellers"}
                        </small>
                        <Hit label={`Open lead: ${l.name}`} onClick={() => setLead(l.id)} />
                        {stage !== "Confirmed" ? (
                          <button type="button" className={styles.move} onClick={() => advance(l.id)}>
                            Move to {STAGES[STAGES.indexOf(stage) + 1]} →
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </>
      ) : null}

      {view === 2 ? (
        <>
          <ViewHead title="Bookings">
            <Btn onClick={toast}>New booking</Btn>
          </ViewHead>
          {bookingRows}
        </>
      ) : null}

      {view === 3 ? (
        <>
          <ViewHead title={`Accounts · ${taka(dues)} due`}>
            <Pills label="Show invoices" options={["All", "Paid", "Due"] as const} value={show} onChange={setShow} />
          </ViewHead>
          <Rows
            items={invoices.filter((i) => show === "All" || i.paid === (show === "Paid"))}
            keyOf={(i) => i.no}
            cols="6em 1.6fr 1fr 1fr auto"
            head={["Invoice", "Client", "Amount", "Due date", "Status"]}
            cells={(i) => [
              i.no,
              i.client,
              taka(i.amount),
              i.due,
              i.paid ? (
                <Badge key="s" tone="good">Paid</Badge>
              ) : (
                <Btn key="s" onClick={() => setInvoices((all) => all.map((x) => (x.no === i.no ? { ...x, paid: true } : x)))}>
                  Mark as paid
                </Btn>
              ),
            ]}
          />
          <ViewHead title="Profit this month">
            <Btn onClick={toast}>Export</Btn>
          </ViewHead>
          <Facts
            items={[
              ["Sales", taka(847500)],
              ["Paid to hotels, airlines and guides", taka(689200)],
              ["Gross profit", taka(158300)],
            ]}
          />
        </>
      ) : null}

      {openLead ? (
        <Drawer
          title={openLead.name}
          onClose={() => setLead(null)}
          actions={
            <>
              <Btn onClick={toast}>Send quote</Btn>
              {openLead.stage !== "Confirmed" ? (
                <Btn primary onClick={() => advance(openLead.id)}>
                  Move to {STAGES[STAGES.indexOf(openLead.stage) + 1]}
                </Btn>
              ) : null}
            </>
          }
        >
          <Facts
            items={[
              ["Stage", openLead.stage],
              ["Trip", openLead.trip],
              ["Travellers", openLead.pax],
              ["Value", taka(openLead.value)],
              ["Came from", openLead.source],
              ["Next step", openLead.next],
            ]}
          />
        </Drawer>
      ) : null}

      {openBooking ? (
        <Drawer title={`Booking ${openBooking.id}`} onClose={() => setBooking(null)} actions={<Btn onClick={toast}>Send itinerary</Btn>}>
          <Facts
            items={[
              ["Client", openBooking.client],
              ["Package", openBooking.pkg],
              ["Dates", openBooking.dates],
              ["Travellers", openBooking.pax],
              ["Total", taka(openBooking.amount)],
              ["Paid", taka(openBooking.paid)],
              ["Due", taka(openBooking.amount - openBooking.paid)],
            ]}
          />
        </Drawer>
      ) : null}
    </>
  );
}
