// Travel CRM demo: sample data only. Edit freely; "Reset demo" returns to it.

export const STAGES = ["New", "Contacted", "Quoted", "Confirmed"] as const;
export type Stage = (typeof STAGES)[number];

export const LEADS: { id: string; name: string; trip: string; pax: number; value: number; stage: Stage; source: string; next: string }[] = [
  { id: "l1", name: "Rahim family", trip: "Cox's Bazar, 3 nights", pax: 4, value: 54000, stage: "New", source: "Facebook", next: "Call back today" },
  { id: "l2", name: "Sadia K.", trip: "Bangkok, 5 days", pax: 2, value: 148000, stage: "New", source: "Website", next: "Send package options" },
  { id: "l3", name: "Office team, 12 people", trip: "Sylhet tea tour", pax: 12, value: 168000, stage: "Contacted", source: "Referral", next: "Confirm dates" },
  { id: "l4", name: "Hasan & Mitu", trip: "Maldives honeymoon", pax: 2, value: 285000, stage: "Quoted", source: "Instagram", next: "Follow up on quote" },
  { id: "l5", name: "Karim A.", trip: "Umrah package, 14 days", pax: 3, value: 495000, stage: "Quoted", source: "Walk-in", next: "Passport copies" },
  { id: "l6", name: "Nabila S.", trip: "Kolkata shopping, 4 days", pax: 2, value: 62000, stage: "Confirmed", source: "Facebook", next: "Send tickets" },
];

export const BOOKINGS = [
  { id: "B-1042", client: "Nabila S.", pkg: "Kolkata shopping, 4 days", dates: "12–15 Dec", pax: 2, amount: 62000, paid: 62000 },
  { id: "B-1041", client: "Jamal family", pkg: "Bangkok package, 5 days", dates: "20–24 Dec", pax: 4, amount: 292000, paid: 212000 },
  { id: "B-1039", client: "Green Field Ltd.", pkg: "Sylhet team retreat", dates: "6–7 Dec", pax: 18, amount: 216000, paid: 100000 },
  { id: "B-1037", client: "Ruma A.", pkg: "Cox's Bazar, 3 nights", dates: "2–5 Dec", pax: 3, amount: 41500, paid: 41500 },
  { id: "B-1035", client: "Tariq H.", pkg: "Dubai visit visa + hotel", dates: "28 Dec–3 Jan", pax: 2, amount: 236000, paid: 120000 },
];

export const INVOICES = [
  { no: "INV-2207", client: "Jamal family", amount: 80000, due: "5 Dec", paid: false },
  { no: "INV-2206", client: "Green Field Ltd.", amount: 116000, due: "1 Dec", paid: false },
  { no: "INV-2205", client: "Tariq H.", amount: 116000, due: "10 Dec", paid: false },
  { no: "INV-2204", client: "Nabila S.", amount: 62000, due: "25 Nov", paid: true },
  { no: "INV-2203", client: "Ruma A.", amount: 41500, due: "20 Nov", paid: true },
];

/** This month's numbers before the items listed above. */
export const BEFORE = { newLeads: 36, confirmed: 19 };
