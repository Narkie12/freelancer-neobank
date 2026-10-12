/* ------------------------------------------------------------------
   Basin — clean domain data for a freelancer neobank
------------------------------------------------------------------ */

export type Tone =
  | 'blue'
  | 'green'
  | 'mint'
  | 'teal'
  | 'orange'
  | 'pink'
  | 'purple'
  | 'indigo'
  | 'yellow'
  | 'red';

export const toneHex: Record<Tone, string> = {
  blue: '#007AFF',
  green: '#34C759',
  mint: '#00C7BE',
  teal: '#30B0C7',
  orange: '#FF9500',
  pink: '#FF2D55',
  purple: '#AF52DE',
  indigo: '#5856D6',
  yellow: '#FFCC00',
  red: '#FF3B30',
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
  amount: number;
  kind: 'in' | 'sweep' | 'out' | 'draw';
  day: string;
  date: string;
};

// Clean zero defaults for new users
export const vaults: Vault[] = [];
export const transactions: Txn[] = [];

/** Monthly income (12 months starting clean at 0) */
export const monthlyIncome = [
  { m: 'Apr', v: 0 },
  { m: 'May', v: 0 },
  { m: 'Jun', v: 0 },
  { m: 'Jul', v: 0 },
  { m: 'Aug', v: 0 },
  { m: 'Sep', v: 0 },
  { m: 'Oct', v: 0 },
  { m: 'Nov', v: 0 },
  { m: 'Dec', v: 0 },
  { m: 'Jan', v: 0 },
  { m: 'Feb', v: 0 },
  { m: 'Mar', v: 0 },
];

/** Weekly income rhythm for the heatmap — 16 weeks x 7 days (all zero) */
export const rhythmWeeks: number[][] = Array.from({ length: 16 }, () => [0, 0, 0, 0, 0, 0, 0]);

export const runwaySeries = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
export const drawSeries = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
export const payYourselfSeries = [0, 0, 0, 0, 0, 0, 0, 0];

export const highlights: {
  glyph: string;
  tone: Tone;
  title: string;
  value: string;
  body: string;
}[] = [
  {
    glyph: '🛟',
    tone: 'teal',
    title: 'Runway',
    value: '0 days',
    body: 'Build up your jars buffer with your weekly rituals.',
  },
  {
    glyph: '🧾',
    tone: 'orange',
    title: 'Tax estimate due',
    value: '--',
    body: 'Set aside automatically from every cleared payment.',
  },
  {
    glyph: '📉',
    tone: 'purple',
    title: 'Income swings',
    value: '0%',
    body: 'Track variance as invoices arrive throughout the month.',
  },
  {
    glyph: '🔥',
    tone: 'pink',
    title: 'Ritual streak',
    value: '0 weeks',
    body: 'Complete your weekly sweep ritual to build your streak.',
  },
];

export const ritualSuggestions: { vaultId: string; rate: number }[] = [];

export type PendingSource = { name: string; amount: number; sub: string };

export type PendingIncomeData = {
  invoices: number;
  total: number;
  sources: PendingSource[];
};

export const pendingIncome: PendingIncomeData = {
  invoices: 0,
  total: 0,
  sources: [],
};

export const taxDeadline = {
  label: 'Next estimate',
  daysAway: 60,
  owed: 0,
  saved: 0,
};

/* ---------------------------- helpers ---------------------------- */

let activeSymbol = '$';
export const setCurrencySymbol = (sym: string) => {
  activeSymbol = sym;
};

export const money = (n: number, opts: { cents?: boolean; sign?: boolean; symbol?: string } = {}) => {
  const { cents = false, sign = false, symbol = activeSymbol } = opts;
  const abs = Math.abs(n);
  const body = abs.toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
  const prefix = sign ? (n < 0 ? '−' : '+') : n < 0 ? '−' : '';
  return prefix + symbol + body;
};

export const compact = (n: number, symbol = activeSymbol) => {
  if (Math.abs(n) >= 1000) return symbol + (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1) + 'k';
  return symbol + Math.round(n);
};