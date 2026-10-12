import { useMemo, useState } from "react";
import { money, toneHex } from "../data";
import { Card, Icon, MetricIcon, Pill } from "../components/ui";
import { useStore } from "../store";
import { cn } from "../utils/cn";

const filters = ["All", "Income", "Set aside", "Spent", "Paid to me"] as const;
type Filter = (typeof filters)[number];

export default function Activity() {
  const { txns } = useStore();
  const [filter, setFilter] = useState<Filter>("All");
  const [q, setQ] = useState("");

  const list = useMemo(
    () =>
      txns.filter((t) => {
        const matchF =
          filter === "All"
            ? true
            : filter === "Income"
              ? t.kind === "in"
              : filter === "Set aside"
                ? t.kind === "sweep"
                : filter === "Paid to me"
                  ? t.kind === "draw"
                  : t.kind === "out";
        const matchQ =
          !q.trim() ||
          (t.label + t.sub).toLowerCase().includes(q.trim().toLowerCase());
        return matchF && matchQ;
      }),
    [txns, filter, q],
  );

  const groups = useMemo(() => {
    const m = new Map<string, typeof list>();
    list.forEach((t) => {
      const arr = m.get(t.day) ?? [];
      arr.push(t);
      m.set(t.day, arr);
    });
    return [...m.entries()];
  }, [list]);

  const inflow = txns.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const outflow = txns.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
  const swept = txns.filter((t) => t.kind === "sweep").reduce((s, t) => s - t.amount, 0);
  const spent = Math.max(0, outflow - swept);
  const safeOutflow = outflow > 0 ? outflow : 1;

  return (
    <div className="flex flex-col gap-4 px-3 pb-6">
      <Card delay={30}>
        <div className="flex items-center gap-2">
          <MetricIcon glyph="list" tone="indigo" />
          <span className="text-[13px] font-semibold tracking-tight text-sub">This month so far</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {[
            { label: "In", val: inflow, cls: "text-h-green", tone: "green" as const, icon: "arrowDown" },
            { label: "Out", val: outflow, cls: "text-h-pink", tone: "pink" as const, icon: "arrowUp" },
          ].map((row) => (
            <div key={row.label} className="rounded-[14px] bg-black/[0.035] p-3">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-sub2">
                <Icon name={row.icon} className="h-3 w-3" strokeWidth={2.4} />
                {row.label}
              </span>
              <p className={cn("mt-1 text-[21px] font-bold tracking-[-0.03em] tnum", row.cls)}>
                {money(row.val)}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-2">
          {[
            { label: "Set aside into jars", val: swept, tone: "indigo" as const, pct: swept / safeOutflow },
            { label: "Real spending", val: spent, tone: "orange" as const, pct: spent / safeOutflow },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="font-medium text-sub">{row.label}</span>
                <span className="font-bold text-ink tnum">{money(row.val)}</span>
              </div>
              <div className="mt-1 h-[5px] w-full overflow-hidden rounded-full bg-black/[0.06]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(row.pct * 100, 4)}%`,
                    background: toneHex[row.tone],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 rounded-[12px] bg-h-teal/[0.08] px-3 py-2.5 text-[11.5px] leading-snug text-sub">
          <span className="font-semibold text-ink">62% of your outflow was automatic.</span> Rent,
          insurance and set-asides moved without you deciding anything this week.
        </p>
      </Card>

      {/* search */}
      <div className="flex items-center gap-2 rounded-[12px] bg-black/[0.05] px-3 py-2.5">
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-sub2" fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" strokeLinecap="round" />
        </svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search clients, jars, notes"
          className="w-full bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-sub2"
        />
        {q && (
          <button onClick={() => setQ("")} className="text-sub2">
            <svg viewBox="0 0 24 24" className="h-4 w-4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </div>

      <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3">
        {filters.map((f) => (
          <Pill key={f} active={filter === f} onClick={() => setFilter(f)} tone="indigo">
            {f}
          </Pill>
        ))}
      </div>

      {groups.length === 0 && (
        <Card className="py-10 text-center">
          <p className="text-[13px] font-semibold text-ink">Nothing here</p>
          <p className="mt-1 text-[11.5px] text-sub">Try another filter or clear your search.</p>
        </Card>
      )}

      {groups.map(([day, items], gi) => (
        <div key={day}>
          <div className="flex items-baseline justify-between px-1 pb-1.5">
            <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-sub2">{day}</p>
            <p className="text-[11px] font-semibold text-sub2">
              {items[0].date}
            </p>
          </div>
          <Card className="divide-y divide-sep px-0 py-0" delay={60 + gi * 40}>
            {items.map((t) => (
              <div key={t.id} className="flex items-center gap-3 px-4 py-3">
                <MetricIcon glyph={t.glyph} tone={t.tone} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold tracking-tight text-ink">
                    {t.label}
                  </p>
                  <p className="truncate text-[11px] text-sub">{t.sub}</p>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      "text-[14px] font-bold tnum",
                      t.amount > 0 ? "text-h-green" : "text-ink",
                    )}
                  >
                    {money(t.amount, { sign: t.amount > 0 })}
                  </p>
                  {t.kind === "sweep" && (
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.05em] text-h-indigo">
                      internal
                    </p>
                  )}
                </div>
              </div>
            ))}
          </Card>
        </div>
      ))}

      <button className="press mx-auto mt-1 rounded-full bg-black/[0.05] px-4 py-2 text-[12px] font-semibold text-sub">
        Load earlier activity
      </button>
    </div>
  );
}
