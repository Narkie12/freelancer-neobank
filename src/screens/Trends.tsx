import { useMemo, useState } from "react";
import { compact, money, monthlyIncome, rhythmWeeks, runwaySeries, taxDeadline } from "../data";
import { AreaLine, BarChart, Heatmap, Progress } from "../components/charts";
import {
  BigNumber,
  Card,
  CardHead,
  Icon,
  MetricIcon,
  Segmented,
} from "../components/ui";
import { useStore } from "../store";
import { cn } from "../utils/cn";

const periods = ["Month", "6 Months", "Year"] as const;
type Period = (typeof periods)[number];

const days = ["M", "T", "W", "T", "F", "S", "S"];

export default function Trends({ openDetail }: { openDetail: (k: string) => void }) {
  const { vaults, baseline, setBaseline, runwayDays, totalSaved } = useStore();
  const [period, setPeriod] = useState<Period>("Year");
  const [sel, setSel] = useState<number | null>(null);

  const slice = useMemo(() => {
    if (period === "Month")
      return { data: [1600, 970, 2400, 4820], labels: ["W1", "W2", "W3", "W4"], avg: 2450 };
    if (period === "6 Months") {
      const s = monthlyIncome.slice(6);
      return { data: s.map((m) => m.v), labels: s.map((m) => m.m), avg: 4010 };
    }
    return { data: monthlyIncome.map((m) => m.v), labels: monthlyIncome.map((m) => m.m), avg: 4268 };
  }, [period]);

  const totals = useMemo(() => {
    const per = Array.from({ length: 7 }, () => 0);
    rhythmWeeks.forEach((w) => w.forEach((v, i) => (per[i] += v)));
    const max = Math.max(...per);
    return { per, max };
  }, []);

  const avgIncome = 4268;
  const sustainable = Math.round((avgIncome * 0.62) / 50) * 50;
  const monthsCovered = totalSaved / baseline;
  const verdict =
    monthsCovered < 1.5
      ? { label: "Not safe", tone: "text-h-red", bg: "bg-h-red/10", note: "One late client and you miss rent." }
      : monthsCovered < 3
        ? { label: "Tight", tone: "text-h-orange", bg: "bg-h-orange/10", note: "Covered, but a slow quarter would sting." }
        : monthsCovered < 5
          ? { label: "Workable", tone: "text-h-teal", bg: "bg-h-teal/10", note: "You could survive a quiet quarter." }
          : { label: "Comfortable", tone: "text-h-green", bg: "bg-h-green/10", note: "Your wage is funded for months ahead." };

  const tax = vaults.find((v) => v.id === "tax" || v.name.toLowerCase().includes("tax")) ?? vaults[0] ?? {
    id: "tax",
    name: "Tax Pot",
    glyph: "🧾",
    tone: "orange" as const,
    saved: 0,
    target: 5000,
    rate: 25,
    cadence: "25% of every invoice",
    note: "Set aside for taxes",
    history: [0, 0, 0, 0, 0, 0, 0, 0],
  };

  return (
    <div className="flex flex-col gap-4 px-3 pb-6">
      <Segmented options={periods} value={period} onChange={(p) => { setPeriod(p); setSel(null); }} />

      {/* income */}
      <Card delay={40} onClick={() => openDetail("income")}>
        <CardHead icon="chart" tone="green" title="Income" onClick={() => openDetail("income")} />
        <div className="mt-2 flex items-end gap-2">
          <BigNumber
            value={
              sel != null ? money(slice.data[sel]) : money(slice.data.reduce((s, v) => s + v, 0))
            }
            size="md"
          />
          <span className="pb-1 text-[12px] font-medium text-sub">
            {sel != null
              ? period === "Month"
                ? "week of Mar"
                : slice.labels[sel]
              : period === "Month"
                ? "this month"
                : period === "6 Months"
                  ? "last 6 months"
                  : "trailing 12 months"}
          </span>
        </div>
        <div className="mt-3">
          <BarChart
            data={slice.data}
            labels={slice.labels}
            tone="green"
            height={124}
            average={slice.avg}
            selectedIndex={sel}
            onSelect={(i) => setSel(sel === i ? null : i)}
          />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            ["Average", money(Math.round(slice.avg)), "per period"],
            [
              "Loudest",
              money(Math.max(...slice.data)),
              slice.labels[slice.data.indexOf(Math.max(...slice.data))] ?? "",
            ],
            [
              "Quietest",
              money(Math.min(...slice.data)),
              slice.labels[slice.data.indexOf(Math.min(...slice.data))] ?? "",
            ],
          ].map(([a, b, c]) => (
            <div key={a} className="rounded-[12px] bg-black/[0.035] px-2 py-2 text-center">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.05em] text-sub2">{a}</p>
              <p className="text-[14px] font-bold tracking-[-0.02em] text-ink tnum">{b}</p>
              <p className="text-[9.5px] text-sub2">{c}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* variability */}
      <Card delay={80}>
        <div className="flex items-center gap-2">
          <MetricIcon glyph="wave" tone="purple" />
          <span className="text-[13px] font-semibold tracking-tight text-sub">Income swings</span>
          <span className="ml-auto text-[11px] font-semibold text-sub2">12 mo</span>
        </div>
        <div className="mt-2.5 flex items-end gap-3">
          <BigNumber value="±62%" size="md" />
          <span className="pb-1 text-[12px] font-medium text-sub">month to month</span>
        </div>
        <p className="mt-1.5 text-[12px] leading-snug text-sub">
          February paid 13% of what October did. Irregular isn't a bug — it's the shape of the work.
          Basin plans around it instead of shaming you for it.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            ["Feast weeks", "7 of 12", "months above $4k", "h-green"],
            ["Famine weeks", "3 of 12", "months under $1.6k", "h-orange"],
          ].map(([a, b, c, tone]) => (
            <div
              key={a}
              className={cn("rounded-[13px] px-3 py-2.5", tone === "h-green" ? "bg-h-green/[0.09]" : "bg-h-orange/[0.09]")}
            >
              <p className="text-[10.5px] font-semibold text-sub">{a}</p>
              <p className={cn("text-[19px] font-bold tracking-[-0.03em] tnum", tone === "h-green" ? "text-h-green" : "text-h-orange")}>
                {b}
              </p>
              <p className="text-[10px] text-sub2">{c}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* rhythm */}
      <Card delay={110}>
        <div className="flex items-center gap-2">
          <MetricIcon glyph="calendar" tone="green" />
          <span className="text-[13px] font-semibold tracking-tight text-sub">When money lands</span>
        </div>
        <p className="mt-1.5 text-[12px] leading-snug text-sub">
          Last 16 weeks. Payments cluster on Tuesdays and Fridays — which is exactly when your sweep
          should run, not Sunday at midnight when you're tired.
        </p>
        <div className="mt-3.5">
          <Heatmap weeks={rhythmWeeks} />
        </div>
        <div className="mt-3 flex items-end gap-[3px]">
          {totals.per.map((v, i) => (
            <div key={i} className="flex flex-1 flex-col items-center">
              <div className="flex h-9 w-full items-end justify-center">
                <div
                  className="grow rounded-t-[3px] bg-h-green/70"
                  style={{
                    width: "62%",
                    height: `${Math.max((v / totals.max) * 100, 3)}%`,
                    transition: "height 700ms cubic-bezier(0.22,1,0.36,1)",
                  }}
                />
              </div>
              <span className="mt-1 text-[9px] font-semibold text-sub2">{days[i]}</span>
            </div>
          ))}
        </div>
        <p className="mt-1.5 text-center text-[11px] font-semibold text-h-green">
          Tue + Fri = 71% of income
        </p>
      </Card>

      {/* runway / baseline simulator */}
      <Card delay={140}>
        <div className="flex items-center gap-2">
          <MetricIcon glyph="target" tone="blue" />
          <span className="text-[13px] font-semibold tracking-tight text-sub">Your wage</span>
          <span className={cn("ml-auto rounded-full px-2 py-[3px] text-[10px] font-bold", verdict.bg, verdict.tone)}>
            {verdict.label}
          </span>
        </div>
        <div className="mt-2.5 flex items-end gap-2">
          <BigNumber value={money(baseline)} unit="/ mo" size="md" />
        </div>
        <p className="mt-1 text-[12px] leading-snug text-sub">{verdict.note}</p>

        <div className="mt-4">
          <input
            type="range"
            min={1200}
            max={5200}
            step={50}
            value={baseline}
            onChange={(e) => setBaseline(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-black/[0.09] accent-h-blue [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_2px_8px_rgba(0,0,0,0.25)]"
            style={{
              background: `linear-gradient(90deg,#007AFF ${((baseline - 1200) / 4000) * 100}%, rgba(0,0,0,0.09) ${((baseline - 1200) / 4000) * 100}%)`,
            }}
          />
          <div className="mt-1 flex justify-between text-[10px] font-medium text-sub2 tnum">
            <span>$1.2k</span>
            <span className="font-bold text-h-blue">suggested {money(sustainable)}</span>
            <span>$5.2k</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-[13px] bg-black/[0.035] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.05em] text-sub2">
              Months funded
            </p>
            <p className="text-[20px] font-bold tracking-[-0.03em] text-ink tnum">
              {monthsCovered.toFixed(1)}
            </p>
          </div>
          <div className="rounded-[13px] bg-black/[0.035] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.05em] text-sub2">
              Runway
            </p>
            <p className="text-[20px] font-bold tracking-[-0.03em] text-ink tnum">{runwayDays} d</p>
          </div>
        </div>
        <button
          onClick={() => setBaseline(sustainable)}
          className="press mt-3 w-full rounded-[13px] bg-h-blue/[0.09] py-3 text-[13px] font-bold text-h-blue"
        >
          Use the suggested wage
        </button>
      </Card>

      {/* runway trend */}
      <Card delay={170} onClick={() => openDetail("runway")}>
        <CardHead icon="wave" tone="teal" title="Runway trend" onClick={() => openDetail("runway")} />
        <div className="mt-2 flex items-end gap-2">
          <BigNumber value={String(runwaySeries[runwaySeries.length - 1])} unit="days" size="md" />
          <span className="pb-1 text-[12px] font-semibold text-h-green tnum">+107 in 14 wk</span>
        </div>
        <div className="-mx-1 mt-2">
          <AreaLine data={runwaySeries} tone="teal" height={116} labels={["Dec", "Jan", "Feb", "Mar"]} />
        </div>
      </Card>

      {/* tax */}
      <Card delay={200}>
        <div className="flex items-center gap-2">
          <MetricIcon glyph="receipt" tone="orange" />
          <span className="text-[13px] font-semibold tracking-tight text-sub">Tax Pot</span>
          <span className="ml-auto text-[11px] font-semibold text-sub2 tnum">
            {taxDeadline.daysAway} days to {taxDeadline.label}
          </span>
        </div>
        <div className="mt-2.5 flex items-end justify-between">
          <BigNumber value={money(tax.saved)} size="md" />
          <span className="pb-1 text-[12px] font-medium text-sub tnum">of {money(taxDeadline.owed)}</span>
        </div>
        <div className="mt-2.5">
          <Progress value={tax.saved / taxDeadline.owed} tone="orange" height={8} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11.5px]">
          <span className="text-sub">
            Need <span className="font-bold text-ink tnum">{money(taxDeadline.owed - tax.saved)}</span> more
          </span>
          <span className="font-semibold text-h-orange tnum">
            {Math.ceil((taxDeadline.owed - tax.saved) / 900)} more sweeps
          </span>
        </div>
      </Card>

      {/* rate */}
      <Card delay={230}>
        <div className="flex items-center gap-2">
          <MetricIcon glyph="banknote" tone="indigo" />
          <span className="text-[13px] font-semibold tracking-tight text-sub">Effective day rate</span>
        </div>
        <div className="mt-2 flex items-end gap-2">
          <BigNumber value="$412" size="md" />
          <span className="pb-1 text-[12px] font-semibold text-h-green">+8% vs last quarter</span>
        </div>
        <div className="mt-3 space-y-2.5">
          {[
            { name: "Northwind", rate: 520, pct: 96, tone: "green" as const },
            { name: "Vellum retainer", rate: 380, pct: 84, tone: "teal" as const },
            { name: "Kestrel Co", rate: 296, pct: 64, tone: "orange" as const },
          ].map((row) => (
            <div key={row.name}>
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="font-medium text-sub">{row.name}</span>
                <span className="font-bold text-ink tnum">${row.rate}/day</span>
              </div>
              <div className="mt-1">
                <Progress value={row.pct / 100} tone={row.tone} height={4} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-snug text-sub">
          <Icon name="sparkle" className="mt-[1px] h-3 w-3 shrink-0 text-h-indigo" strokeWidth={2.2} />
          Kestrel pays {compact(296)}/day — the lowest of your top three. Raising them to $380 would
          add {money(2100)} a year at current volume.
        </p>
      </Card>
    </div>
  );
}
