// Aximest One demo: sample data only, modelled on the real app's screens in
// design-refs/aximest-one/. Edit freely; "Reset demo" returns to it. Amounts in taka.

export const OUTLETS = [
  { id: "ctg", name: "Chittagong Shop", area: "GEC Circle", counters: 2, openSince: "10:00", todayBase: 72300 },
  { id: "dhk", name: "Dhanmondi Shop", area: "Road 27", counters: 3, openSince: "10:30", todayBase: 61900 },
  { id: "syl", name: "Sylhet Shop", area: "Zindabazar", counters: 1, openSince: "11:00", todayBase: 50050 },
] as const;

export type OutletId = (typeof OUTLETS)[number]["id"];

/** The counter the Register view sells from. */
export const COUNTER = { outlet: "ctg" as OutletId, name: "Counter 2", code: "CTG-T2", shiftSince: "14:41" };

export const CATEGORIES = ["Men", "Boys", "Accessories", "Islamic Items", "Attar"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Product = {
  id: string;
  name: string;
  variant: string;
  sku: string;
  category: Category;
  price: number;
  cost: number;
  reorderAt: number;
  stock: Record<OutletId, number>;
  /** Tile colour in the product grid, like the real app's initials tiles. */
  tone: string;
};

export const PRODUCTS: Product[] = [
  { id: "cp", name: "Cotton Panjabi", variant: "12 × Colour · Size", sku: "DMPJ201", category: "Men", price: 1650, cost: 950, reorderAt: 10, stock: { ctg: 95, dhk: 64, syl: 30 }, tone: "#dfe6f7" },
  { id: "ec", name: "Embroidered Cap", variant: "DMCP602-WHT", sku: "DMCP602", category: "Islamic Items", price: 450, cost: 210, reorderAt: 10, stock: { ctg: 7, dhk: 22, syl: 9 }, tone: "#e9e3f8" },
  { id: "ep", name: "Embroidered Panjabi", variant: "8 × Colour · Size", sku: "DMPJ305", category: "Men", price: 3450, cost: 2100, reorderAt: 8, stock: { ctg: 47, dhk: 31, syl: 12 }, tone: "#e6efe4" },
  { id: "et", name: "Emirati Thobe", variant: "8 × Colour · Size", sku: "DMTH110", category: "Men", price: 3500, cost: 2200, reorderAt: 8, stock: { ctg: 53, dhk: 18, syl: 11 }, tone: "#f3ead9" },
  { id: "ht", name: "Half Sleeve Thobe", variant: "6 × Colour · Size", sku: "DMTH140", category: "Men", price: 2600, cost: 1500, reorderAt: 8, stock: { ctg: 50, dhk: 27, syl: 14 }, tone: "#dfe6f7" },
  { id: "ks", name: "Kabli Suit", variant: "9 × Colour · Size", sku: "DMKS220", category: "Men", price: 2950, cost: 1750, reorderAt: 8, stock: { ctg: 61, dhk: 40, syl: 16 }, tone: "#e9e3f8" },
  { id: "kp", name: "Kids Panjabi", variant: "8 × Colour · Size", sku: "DMKP410", category: "Boys", price: 950, cost: 520, reorderAt: 10, stock: { ctg: 50, dhk: 35, syl: 20 }, tone: "#e6efe4" },
  { id: "kc", name: "Knitted Prayer Cap", variant: "2 × Colour", sku: "DMCP650", category: "Islamic Items", price: 250, cost: 110, reorderAt: 10, stock: { ctg: 17, dhk: 26, syl: 8 }, tone: "#f3ead9" },
  { id: "mp", name: "Miswak Pack", variant: "DMIS803", sku: "DMIS803", category: "Islamic Items", price: 120, cost: 55, reorderAt: 5, stock: { ctg: 3, dhk: 12, syl: 6 }, tone: "#e6efe4" },
  { id: "mt", name: "Moroccan Thobe", variant: "6 × Colour · Size", sku: "DMTH180", category: "Men", price: 3800, cost: 2400, reorderAt: 6, stock: { ctg: 35, dhk: 14, syl: 5 }, tone: "#dfe6f7" },
  { id: "ma", name: "Musk Attar", variant: "2 × Size", sku: "DMAT710", category: "Attar", price: 300, cost: 140, reorderAt: 6, stock: { ctg: 22, dhk: 15, syl: 4 }, tone: "#f3ead9" },
  { id: "ot", name: "Omani Thobe", variant: "12 × Colour · Size", sku: "DMTH160", category: "Men", price: 3200, cost: 1950, reorderAt: 8, stock: { ctg: 60, dhk: 25, syl: 10 }, tone: "#e9e3f8" },
  { id: "oa", name: "Oud Attar", variant: "2 × Size", sku: "DMAT720", category: "Attar", price: 450, cost: 220, reorderAt: 6, stock: { ctg: 27, dhk: 0, syl: 7 }, tone: "#f3ead9" },
  { id: "tb", name: "Tasbih Beads", variant: "99 beads · 3 × Colour", sku: "DMIS820", category: "Accessories", price: 350, cost: 150, reorderAt: 6, stock: { ctg: 14, dhk: 9, syl: 0 }, tone: "#e6efe4" },
  { id: "pm", name: "Prayer Mat", variant: "4 × Colour", sku: "DMIS840", category: "Accessories", price: 1200, cost: 700, reorderAt: 5, stock: { ctg: 24, dhk: 11, syl: 6 }, tone: "#dfe6f7" },
  { id: "bp", name: "Boys Pajama Set", variant: "5 × Size", sku: "DMBP430", category: "Boys", price: 750, cost: 380, reorderAt: 8, stock: { ctg: 11, dhk: 4, syl: 9 }, tone: "#e9e3f8" },
];

export const PAYMENT_METHODS = ["Cash", "bKash", "Nagad", "Card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export type Sale = {
  id: string;
  time: string;
  outlet: OutletId;
  method: PaymentMethod;
  lines: { id: string; qty: number; price: number }[];
};

/** Today's latest sales; the ones made in the demo are added on top. */
export const SALES: Sale[] = [
  { id: "CTG-T2-0141", time: "14:52", outlet: "ctg", method: "bKash", lines: [{ id: "ep", qty: 1, price: 3450 }, { id: "ec", qty: 1, price: 450 }] },
  { id: "DHK-T1-0218", time: "14:47", outlet: "dhk", method: "Card", lines: [{ id: "mt", qty: 1, price: 3800 }] },
  { id: "CTG-T1-0139", time: "14:31", outlet: "ctg", method: "Cash", lines: [{ id: "kp", qty: 2, price: 950 }] },
  { id: "SYL-T1-0077", time: "14:20", outlet: "syl", method: "Nagad", lines: [{ id: "oa", qty: 2, price: 450 }, { id: "ma", qty: 1, price: 300 }] },
  { id: "DHK-T3-0102", time: "14:05", outlet: "dhk", method: "Cash", lines: [{ id: "cp", qty: 2, price: 1650 }] },
];

/** Sales made before the listed ones today, so the totals look like a real day. */
export const ITEMS_SOLD_BEFORE = 395;
export const ORDERS_BEFORE = 132;

/** This month before today; today's sales are added on top. */
export const MONTH = { before: 4051550, target: 5000000 };

/** Units sold this month before today, for "Best sellers". */
export const MONTH_SOLD: Record<string, number> = {
  ep: 64, mt: 41, ot: 38, cp: 92, et: 30, ks: 27, ht: 24, kp: 55, oa: 70, ma: 66, pm: 18, ec: 48,
};

/** Daily totals for the 13 days before today, oldest first. */
export const DAYS = [
  { label: "9", total: 152000 }, { label: "10", total: 101000 }, { label: "11", total: 74000 },
  { label: "12", total: 93000 }, { label: "13", total: 109000 }, { label: "14", total: 117000 },
  { label: "15", total: 146000 }, { label: "16", total: 231000 }, { label: "17", total: 97000 },
  { label: "18", total: 93000 }, { label: "19", total: 102000 }, { label: "20", total: 115000 },
  { label: "21", total: 136000 },
];

export const WEEKS = [
  { label: "W40", total: 812000 }, { label: "W41", total: 905000 }, { label: "W42", total: 870000 },
  { label: "W43", total: 1012000 }, { label: "W44", total: 958000 }, { label: "W45", total: 1104000 },
];

export const CHANNELS = [
  { name: "Counter", share: 62, amount: 2626200, color: "#111" },
  { name: "Facebook", share: 18, amount: 762400, color: "#5b5bf0" },
  { name: "Shopify", share: 12, amount: 508300, color: "#a8e3cf" },
  { name: "Instagram", share: 8, amount: 338900, color: "#f6b8be" },
];

/** Busy hours: rows 11am..9pm (two-hour steps), columns Sat..Fri, 0-4 intensity. */
export const BUSY = {
  hours: ["11 am", "1 pm", "3 pm", "5 pm", "7 pm", "9 pm"],
  days: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"],
  grid: [
    [1, 0, 0, 0, 1, 1, 2],
    [1, 1, 1, 1, 1, 2, 2],
    [2, 1, 1, 1, 2, 2, 3],
    [2, 2, 2, 2, 2, 3, 4],
    [3, 3, 2, 3, 3, 4, 4],
    [2, 1, 1, 1, 2, 3, 3],
  ],
};

export const SUPPLIERS = [
  { name: "Noor Textiles", supplies: "Panjabi and thobe fabric", phone: "01XXX-XXX101", lastOrder: "18 Nov", due: 185000 },
  { name: "Al-Madina Attar House", supplies: "Attar and oud", phone: "01XXX-XXX204", lastOrder: "12 Nov", due: 42000 },
  { name: "Chawkbazar Caps", supplies: "Caps and prayer caps", phone: "01XXX-XXX318", lastOrder: "9 Nov", due: 0 },
  { name: "Kids Wear BD", supplies: "Boys' clothing", phone: "01XXX-XXX422", lastOrder: "2 Nov", due: 36500 },
  { name: "Prayer Essentials Ltd.", supplies: "Mats, tasbih, miswak", phone: "01XXX-XXX530", lastOrder: "28 Oct", due: 0 },
];
