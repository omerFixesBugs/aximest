// Aximest ERP demo: sample data only. Edit freely; the demo reads it on load and "Reset demo" returns to it.

export const EVENTS = [
  { tag: "Finance", text: "Invoice #2041 matched to bank payment" },
  { tag: "Sales", text: "New lead scored 86, assigned to Rafi" },
  { tag: "Stock", text: "SKU-118 running low, reorder drafted" },
  { tag: "Support", text: "Ticket #932 answered by AI agent" },
  { tag: "Reports", text: "Weekly sales report sent to 4 managers" },
  { tag: "Delivery", text: "Order #5520 rescheduled, customer notified" },
  { tag: "HR", text: "Leave request approved, payroll updated" },
];

/** Twelve weeks of revenue, drawn as a rising line. */
export const SERIES = [32, 30, 38, 36, 44, 41, 52, 50, 58, 63, 61, 74];

export type OrderStatus = "Processing" | "Shipped" | "Delivered";

export const ORDERS: {
  id: string;
  customer: string;
  date: string;
  status: OrderStatus;
  lines: { item: string; qty: number; price: number }[];
}[] = [
  { id: "#5524", customer: "Lotus Retail", date: "Today, 11:20", status: "Processing", lines: [{ item: "Steel shelving unit", qty: 4, price: 220 }, { item: "Bolt kit", qty: 4, price: 12 }] },
  { id: "#5523", customer: "Meghna Foods", date: "Today, 09:45", status: "Processing", lines: [{ item: "Packing film, 50 rolls", qty: 2, price: 310 }] },
  { id: "#5522", customer: "Delta Motors", date: "Yesterday", status: "Shipped", lines: [{ item: "Oil filter", qty: 60, price: 9 }, { item: "Brake pads", qty: 20, price: 34 }] },
  { id: "#5521", customer: "Riverside Hotels", date: "Yesterday", status: "Shipped", lines: [{ item: "Bath towel, white", qty: 120, price: 7 }] },
  { id: "#5520", customer: "Nadia R.", date: "2 days ago", status: "Delivered", lines: [{ item: "Desk lamp", qty: 1, price: 48 }] },
  { id: "#5519", customer: "Crescent Pharma", date: "3 days ago", status: "Delivered", lines: [{ item: "Cold-chain box", qty: 30, price: 41 }] },
];

export const STOCK = [
  { sku: "SKU-104", name: "Steel shelving unit", onHand: 38, reorderAt: 10 },
  { sku: "SKU-118", name: "Packing film, 50 rolls", onHand: 6, reorderAt: 12 },
  { sku: "SKU-121", name: "Oil filter", onHand: 240, reorderAt: 80 },
  { sku: "SKU-133", name: "Brake pads", onHand: 18, reorderAt: 25 },
  { sku: "SKU-140", name: "Bath towel, white", onHand: 410, reorderAt: 150 },
  { sku: "SKU-152", name: "Cold-chain box", onHand: 72, reorderAt: 40 },
  { sku: "SKU-167", name: "Desk lamp", onHand: 3, reorderAt: 15 },
];

export const CUSTOMERS = [
  { name: "Delta Motors", city: "Dhaka", orders: 48, spent: 212400, contact: "Purchasing desk" },
  { name: "Crescent Pharma", city: "Chattogram", orders: 31, spent: 184000, contact: "Store manager" },
  { name: "Riverside Hotels", city: "Sylhet", orders: 22, spent: 131200, contact: "Housekeeping lead" },
  { name: "Meghna Foods", city: "Dhaka", orders: 19, spent: 97300, contact: "Ops team" },
  { name: "Lotus Retail", city: "Khulna", orders: 15, spent: 88100, contact: "Owner" },
];

export const AUTOMATIONS = [
  { name: "Match bank payments to invoices", when: "Every hour", on: true, runs: 412 },
  { name: "Draft reorders for low stock", when: "When stock hits reorder level", on: true, runs: 38 },
  { name: "Weekly sales report to managers", when: "Mondays, 9am", on: true, runs: 12 },
  { name: "Remind customers of overdue invoices", when: "3 days after due date", on: false, runs: 0 },
  { name: "Answer order-status emails with AI", when: "New email", on: true, runs: 960 },
];

export const REPORTS = [
  { name: "Sales by week", schedule: "Mondays, 9am", last: "2 days ago" },
  { name: "Profit and loss", schedule: "Monthly", last: "1 Nov" },
  { name: "Stock valuation", schedule: "Monthly", last: "1 Nov" },
  { name: "Payroll summary", schedule: "Monthly", last: "30 Oct" },
];
