// Pulse Dashboards demo: sample data only. Edit freely; "Reset demo" returns to it.

export const REGIONS = [
  { name: "Dhaka", value: 92 },
  { name: "Chattogram", value: 71 },
  { name: "Sylhet", value: 48 },
  { name: "Khulna", value: 39 },
  { name: "Rajshahi", value: 33 },
  { name: "Online", value: 84 },
];

export const ACCOUNTS = [
  { name: "Delta Motors", region: "Dhaka", value: "$212k", change: "+12%", orders: 48, product: "Fleet parts" },
  { name: "Crescent Pharma", region: "Chattogram", value: "$184k", change: "+8%", orders: 31, product: "Cold-chain supplies" },
  { name: "Riverside Hotels", region: "Sylhet", value: "$131k", change: "+21%", orders: 22, product: "Linen and amenities" },
  { name: "Meghna Foods", region: "Dhaka", value: "$97k", change: "-3%", orders: 19, product: "Packaging" },
  { name: "Lotus Retail", region: "Khulna", value: "$88k", change: "+5%", orders: 15, product: "Shelving" },
  { name: "Padma Textiles", region: "Rajshahi", value: "$64k", change: "+9%", orders: 12, product: "Packaging" },
  { name: "Shop online", region: "Online", value: "$158k", change: "+17%", orders: 1240, product: "Mixed" },
];

export const PRODUCTS = [
  { name: "Packaging", revenue: "$161k", margin: "38%", change: "+6%" },
  { name: "Fleet parts", revenue: "$212k", margin: "29%", change: "+12%" },
  { name: "Cold-chain supplies", revenue: "$184k", margin: "44%", change: "+8%" },
  { name: "Linen and amenities", revenue: "$131k", margin: "47%", change: "+21%" },
  { name: "Shelving", revenue: "$88k", margin: "33%", change: "+5%" },
];

export const SOURCES = [
  { name: "Aximest ERP", kind: "Orders, stock, finance", synced: "2 min ago" },
  { name: "Shop POS", kind: "Counter sales", synced: "5 min ago" },
  { name: "Facebook Ads", kind: "Ad spend and clicks", synced: "1 hour ago" },
  { name: "Bank feed", kind: "Payments in and out", synced: "This morning" },
];

export const ALERTS = [
  { text: "Sylhet sales up 21% this week", when: "Today", read: false },
  { text: "Meghna Foods orders down 3%", when: "Yesterday", read: false },
  { text: "Gross margin crossed 42%", when: "Monday", read: true },
];
