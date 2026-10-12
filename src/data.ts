/* ------------------------------------------------------------------
   Basin — mock domain data for a freelancer neobank
------------------------------------------------------------------ */

export type Tone =
  | "blue"
  | "green"
  | "mint"
  | "teal"
  | "orange"
  | "pink"
  | "purple"
  | "indigo"
  | "yellow"
  | "red";

export const toneHex: Record<Tone, string> = {
  blue: "#007AFF",
  green: "#34C759",
  mint: "#00C7BE",
  teal: "#30B0C7",
  orange: "#FF9500",
  pink: "#FF2D55",
  purple: "#AF52DE",
  indigo: "#5856D6",
  yellow: "#FFCC00",
  red: "#FF3B30",
};

export type Vault = {
  id: string;
  name: string;
  glyph: string;
  tone: Tone;
  saved: number;
  target: number;
  /** percentage of every incoming payment auto-swept here */
  rate: number;
  cadence: string;
  note: string;
  history: number[];
};

export type Txn = {
  id: string;
  label: string;
  sub: string;
  glyph: string;
  tone: Tone;
  amount: number; // negative = money out
  kind: "in" | "sweep" | "out" | "draw";
  day: string; // ISO-ish label
  date: string;
};

export const vaults: Vault[] = [
  {
    id: "tax",
    name: "Tax Pot",
    glyph: "🧾",
    tone: "orange",
    saved: 6420,
    target: 9400,
    rate: 28,
    cadence: "28% of every invoice",
    note: "Covers Q1 estimate + CPA fee in April.",
    history: [1200, 2100, 2980, 3720, 4300, 5105, 5740, 6420],
  },
  {
    id: "floor",
    name: "Rent Floor",
    glyph: "🏠",
    tone: "blue",
    saved: 4300,
    target: 6450,
    rate: 20,
    cadence: "3 months of $2,150",
    note: "Keeps the lease boring, whatever the month does.",
    history: [0, 1050, 2150, 2150, 3200, 4300, 4300, 4300],
  },
  {
    id: "famine",
    name: "Famine Fund",
    glyph: "🌊",
    tone: "teal",
    saved: 7880,
    target: 12000,
    rate: 15,
    cadence: "15% of every invoice",
    note: "Target = 90 quiet days at your baseline draw.",
    history: [1900, 2600, 3400, 4200, 5300, 6100, 7050, 7880],
  },
  {
    id: "gear",
    name: "New Tablet",
    glyph: "🎨",
    tone: "purple",
    saved: 1650,
    target: 2400,
    rate: 6,
    cadence: "6% of every invoice",
    note: "Cintiq replacement, ETA 6 more weeks of sweeps.",
    history: [180, 420, 690, 980, 1180, 1400, 1540, 1650],
  },
  {
    id: "breather",
    name: "Breather",
    glyph: "☕️",
    tone: "pink",
    saved: 410,
    target: 600,
    rate: 5,
    cadence: "5% of every invoice",
    note: "Guilt-free. Spend it on anything at all.",
    history: [40, 90, 150, 210, 270, 320, 370, 410],
  },
  {
    id: "lisbon",
    name: "Off-season Lisbon",
    glyph: "✈️",
    tone: "indigo",
    saved: 980,
    target: 3200,
    rate: 4,
    cadence: "4% of every invoice",
    note: "February is dead every year. Work from somewhere warm.",
    history: [0, 120, 260, 380, 520, 640, 820, 980],
  },
];

export const transactions: Txn[] = [
  {
    id: "t1",
    label: "Invoice 2291 · Northwind",
    sub: "Brand illustration suite",
    glyph: "⬇️",
    tone: "green",
    amount: 2400,
    kind: "in",
    day: "Today",
    date: "Sun 8 Mar",
  },
  {
    id: "t2",
    label: "Ritual sweep · 5 jars",
    sub: "Sun set-aside · week 14",
    glyph: "🫙",
    tone: "indigo",
    amount: -1832,
    kind: "sweep",
    day: "Today",
    date: "Sun 8 Mar",
  },
  {
    id: "t3",
    label: "Invoice 2288 · Kestrel Co",
    sub: "Editorial spot, 2 revisions",
    glyph: "⬇️",
    tone: "green",
    amount: 1450,
    kind: "in",
    day: "Today",
    date: "Sun 8 Mar",
  },
  {
    id: "t4",
    label: "Pay yourself",
    sub: "Monthly baseline draw",
    glyph: "🌤",
    tone: "blue",
    amount: 2850,
    kind: "draw",
    day: "Yesterday",
    date: "Sat 7 Mar",
  },
  {
    id: "t5",
    label: "Rent · Loft on 9th",
    sub: "Paid from Rent Floor",
    glyph: "🏠",
    tone: "blue",
    amount: -2150,
    kind: "out",
    day: "Yesterday",
    date: "Sat 7 Mar",
  },
  {
    id: "t6",
    label: "Invoice 2284 · Halcyon",
    sub: "Motion storyboard",
    glyph: "⬇️",
    tone: "green",
    amount: 970,
    kind: "in",
    day: "Thu 5 Mar",
    date: "Thu 5 Mar",
  },
  {
    id: "t7",
    label: "Adobe · annual",
    sub: "Split across 3 jars",
    glyph: "🧰",
    tone: "purple",
    amount: -659,
    kind: "out",
    day: "Wed 4 Mar",
    date: "Wed 4 Mar",
  },
  {
    id: "t8",
    label: "Tax Pot top-up",
    sub: "28% of Halcyon invoice",
    glyph: "🧾",
    tone: "orange",
    amount: -272,
    kind: "sweep",
    day: "Thu 5 Mar",
    date: "Thu 5 Mar",
  },
  {
    id: "t9",
    label: "Invoice 2280 · Mireva",
    sub: "Packaging pattern",
    glyph: "⬇️",
    tone: "green",
    amount: 3180,
    kind: "in",
    day: "Tue 3 Mar",
    date: "Tue 3 Mar",
  },
  {
    id: "t10",
    label: "Fachidia Coffee",
    sub: "Card · Breather jar",
    glyph: "☕️",
    tone: "pink",
    amount: -18,
    kind: "out",
    day: "Tue 3 Mar",
    date: "Tue 3 Mar",
  },
  {
    id: "t11",
    label: "Invoice 2276 · Vellum",
    sub: "Retainer, month 4",
    glyph: "⬇️",
    tone: "green",
    amount: 1600,
    kind: "in",
    day: "Mon 2 Mar",
    date: "Mon 2 Mar",
  },
  {
    id: "t12",
    label: "Health insurance",
    sub: "Autopay · Freelancers NHS+",
    glyph: "🩺",
    tone: "teal",
    amount: -412,
    kind: "out",
    day: "Mon 2 Mar",
    date: "Mon 2 Mar",
  },
];

/** Irregular monthly income, last 12 months */
export const monthlyIncome = [
  { m: "Apr", v: 5120 },
  { m: "May", v: 3480 },
  { m: "Jun", v: 7890 },
  { m: "Jul", v: 2210 },
  { m: "Aug", v: 1840 },
  { m: "Sep", v: 6420 },
  { m: "Oct", v: 9820 },
  { m: "Nov", v: 4310 },
  { m: "Dec", v: 1260 },
  { m: "Jan", v: 2380 },
  { m: "Feb", v: 1470 },
  { m: "Mar", v: 4820 },
];

/** Weekly income rhythm for the heatmap — 16 weeks × 7 days */
export const rhythmWeeks: number[][] = [
  [0, 0, 640, 0, 1200, 0, 0],
  [0, 480, 0, 0, 0, 980, 0],
  [0, 0, 0, 2400, 0, 0, 0],
  [0, 320, 0, 0, 760, 0, 0],
  [0, 0, 1600, 0, 0, 0, 0],
  [0, 0, 0, 0, 3180, 0, 0],
  [0, 240, 0, 0, 0, 0, 0],
  [0, 0, 900, 0, 1450, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 1600, 0, 0, 0, 640, 0],
  [0, 0, 0, 2880, 0, 0, 0],
  [0, 420, 0, 0, 0, 0, 0],
  [0, 0, 1150, 0, 2400, 0, 0],
  [0, 0, 0, 0, 970, 0, 0],
  [0, 1450, 0, 0, 0, 0, 0],
  [0, 0, 0, 1600, 0, 2400, 0],
];

export const runwaySeries = [
  41, 38, 52, 63, 58, 71, 96, 108, 122, 131, 118, 126, 137, 148,
];

export const drawSeries = [
  2850, 2850, 2850, 2850, 2400, 2850, 2850, 2850, 2600, 2850, 2850, 2850,
];

export const payYourselfSeries = [1900, 2400, 2100, 2650, 2850, 2850, 2850, 2850];

export const highlights: {
  glyph: string;
  tone: Tone;
  title: string;
  value: string;
  body: string;
}[] = [
  {
    glyph: "🛟",
    tone: "teal",
    title: "Runway",
    value: "148 days",
    body: "Even if nothing else lands, you're paid into late July.",
  },
  {
    glyph: "🧾",
    tone: "orange",
    title: "Tax estimate due",
    value: "43 days",
    body: "$2,580 short of the Q1 figure. Two more sweeps covers it.",
  },
  {
    glyph: "📉",
    tone: "purple",
    title: "Income swings",
    value: "±62%",
    body: "Your quietest month was 13% of your loudest.",
  },
  {
    glyph: "🔥",
    tone: "pink",
    title: "Ritual streak",
    value: "14 weeks",
    body: "Sunday, 8pm. Longest run since you went solo.",
  },
];

export const ritualSuggestions = [
  { vaultId: "tax", rate: 28 },
  { vaultId: "floor", rate: 20 },
  { vaultId: "famine", rate: 15 },
  { vaultId: "gear", rate: 6 },
  { vaultId: "breather", rate: 5 },
  { vaultId: "lisbon", rate: 4 },
];

export const pendingIncome = {
  invoices: 3,
  total: 4820,
  sources: [
    { name: "Northwind", amount: 2400, sub: "Invoice 2291" },
    { name: "Kestrel Co", amount: 1450, sub: "Invoice 2288" },
    { name: "Vellum", amount: 970, sub: "Retainer, month 5" },
  ],
};

export const taxDeadline = {
  label: "Q1 estimate",
  daysAway: 43,
  owed: 5340,
  saved: 2760,
};

/* ---------------------------- helpers ---------------------------- */

let activeSymbol = "$";
export const setCurrencySymbol = (sym: string) => {
  activeSymbol = sym;
};

export const money = (n: number, opts: { cents?: boolean; sign?: boolean; symbol?: string } = {}) => {
  const { cents = false, sign = false, symbol = activeSymbol } = opts;
  const abs = Math.abs(n);
  const body = abs.toLocaleString("en-US", {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
  const prefix = sign ? (n < 0 ? "−" : "+") : n < 0 ? "−" : "";
  return `${prefix}${symbol}${body}`;
};

export const compact = (n: number, symbol = activeSymbol) => {
  if (Math.abs(n) >= 1000) return `${symbol}${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`;
  return `${symbol}${Math.round(n)}`;
};

