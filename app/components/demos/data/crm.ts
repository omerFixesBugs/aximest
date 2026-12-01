// Aximest CRM demo: sample data only. Edit freely; "Reset demo" returns to it.

export const STAGES = ["Lead", "Qualified", "Proposal", "Won"] as const;
export type Stage = (typeof STAGES)[number];

export const OWNERS: Record<string, string> = {
  RA: "Rafi A.",
  SK: "Sara K.",
  TJ: "Tanvir J.",
  MI: "Mim I.",
};

export const DEALS: { company: string; value: number; owner: string; stage: Stage; next: string }[] = [
  { company: "Meghna Foods", value: 18400, owner: "RA", stage: "Lead", next: "Intro call on Thursday" },
  { company: "Northwind Clinics", value: 42000, owner: "SK", stage: "Lead", next: "Send case study" },
  { company: "Padma Textiles", value: 9800, owner: "TJ", stage: "Lead", next: "Confirm budget" },
  { company: "Blue Harbor Logistics", value: 64500, owner: "RA", stage: "Qualified", next: "Demo with ops team" },
  { company: "Sundarban Agro", value: 27300, owner: "MI", stage: "Qualified", next: "Share pricing" },
  { company: "Crescent Pharma", value: 118000, owner: "SK", stage: "Proposal", next: "Proposal review, Monday" },
  { company: "Lotus Retail Group", value: 51200, owner: "TJ", stage: "Proposal", next: "Answer contract questions" },
  { company: "Delta Motors", value: 86900, owner: "MI", stage: "Won", next: "Kick-off meeting" },
  { company: "Riverside Hotels", value: 33750, owner: "RA", stage: "Won", next: "Send onboarding pack" },
];

export const CONTACTS = [
  { name: "Farhan H.", company: "Blue Harbor Logistics", role: "Head of operations", last: "Called yesterday" },
  { name: "Lamia S.", company: "Crescent Pharma", role: "Procurement lead", last: "Email, 2 days ago" },
  { name: "Arif K.", company: "Delta Motors", role: "IT manager", last: "Meeting, last week" },
  { name: "Nusrat J.", company: "Meghna Foods", role: "Owner", last: "New lead" },
  { name: "Imran C.", company: "Lotus Retail Group", role: "Finance director", last: "Email, today" },
  { name: "Sadia R.", company: "Northwind Clinics", role: "Practice manager", last: "Web form, today" },
];

export const TASKS = [
  { text: "Call Farhan about the demo date", due: "Today", done: false },
  { text: "Send pricing to Sundarban Agro", due: "Today", done: false },
  { text: "Update Crescent Pharma proposal", due: "Tomorrow", done: false },
  { text: "Book kick-off with Delta Motors", due: "This week", done: true },
];

export const SEQUENCES = [
  { name: "New lead welcome", steps: 3, active: 24, replies: "41%" },
  { name: "Proposal follow-up", steps: 4, active: 9, replies: "36%" },
  { name: "Win-back, quiet 90 days", steps: 2, active: 15, replies: "18%" },
];
