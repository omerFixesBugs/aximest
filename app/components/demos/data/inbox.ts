// Inbox Agent demo: sample data only. Edit freely; "Reset demo" returns to it.

export type Folder = "Support" | "Sales" | "Billing" | "Escalated";

export const MAIL: {
  id: string;
  from: string;
  subject: string;
  tag: string;
  status: string;
  folder: Folder;
  /** True while the AI's draft waits for a person to approve it. */
  needsApproval: boolean;
  reply: string;
  facts: string[];
}[] = [
  {
    id: "m1", from: "Nadia R.", subject: "Where is my order #5520?", tag: "Order status", status: "Auto-replied", folder: "Support", needsApproval: false,
    reply: "Hi Nadia, your order #5520 left our warehouse this morning and will reach you tomorrow before 6pm. You can follow it with the tracking link in your confirmation email.",
    facts: ["Tracking sent"],
  },
  {
    id: "m2", from: "Karim Traders", subject: "Invoice copy for March please", tag: "Billing", status: "Auto-replied", folder: "Billing", needsApproval: false,
    reply: "Hello, I've attached the March invoice (#2041) as a PDF. It was paid in full on 4 April, so nothing is due.",
    facts: ["Invoice #2041 attached"],
  },
  {
    id: "m3", from: "S. Ahmed", subject: "Product arrived damaged", tag: "Refund", status: "Drafted", folder: "Support", needsApproval: true,
    reply: "Hi S. Ahmed, sorry your order arrived damaged. I've issued a full refund of $48.00 to your card and booked a free pickup for tomorrow, 10am to 1pm. No need to repack it.",
    facts: ["Refund $48.00", "Pickup booked"],
  },
  {
    id: "m4", from: "Blue Harbor", subject: "Contract renewal question", tag: "Sales", status: "Routed to Rafi", folder: "Sales", needsApproval: true,
    reply: "Hi, thanks for asking about renewal. Rafi looks after your account and will call you today to go through the new terms. Your current contract runs until 30 June.",
    facts: ["Routed to Rafi"],
  },
  {
    id: "m5", from: "Tania M.", subject: "Can I change my delivery slot?", tag: "Delivery", status: "Auto-replied", folder: "Support", needsApproval: false,
    reply: "Hi Tania, done. Your delivery has moved to Saturday, 2pm to 5pm. You'll get a text when the driver is on the way.",
    facts: ["Slot moved"],
  },
  {
    id: "m6", from: "Lotus Retail", subject: "Bulk price for 200 units?", tag: "Sales", status: "Drafted", folder: "Sales", needsApproval: true,
    reply: "Hello, for 200 units we can offer our volume price with free delivery in Khulna. I've attached a quote that is valid for 14 days.",
    facts: ["Quote attached"],
  },
  {
    id: "m7", from: "Meghna Foods", subject: "Charged twice this month", tag: "Billing", status: "Drafted", folder: "Billing", needsApproval: true,
    reply: "Hi, you're right, the November payment went through twice. I've refunded the second charge; it will be back in your account in 3 to 5 working days.",
    facts: ["Refund queued"],
  },
  {
    id: "m8", from: "Arif K.", subject: "Very unhappy with the last delivery", tag: "Complaint", status: "Escalated", folder: "Escalated", needsApproval: true,
    reply: "Dear Arif, I'm sorry about the last delivery. Our operations manager will call you within the hour to put this right.",
    facts: ["Manager notified"],
  },
];

export const RULES = [
  { name: "Answer order-status questions automatically", on: true },
  { name: "Draft refunds under $100 for approval", on: true },
  { name: "Send sales questions to the account owner", on: true },
  { name: "Escalate angry emails to a manager", on: true },
  { name: "Reply outside working hours", on: false },
];

export const STATS = [
  { name: "Order status", count: 96, ai: "100%" },
  { name: "Delivery", count: 54, ai: "92%" },
  { name: "Billing", count: 41, ai: "63%" },
  { name: "Refunds", count: 32, ai: "Drafted" },
  { name: "Sales", count: 25, ai: "Routed" },
];
