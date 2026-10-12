import {
  highlights,
  money,
  monthlyIncome,
  payYourselfSeries,
  pendingIncome,
  runwaySeries,
  toneHex,
  compact,
} from "../data";
import { AreaLine, Progress, Rings, Sparkline, StackedSplit } from "../components/charts";
import {
  BigNumber,
  Card,
  CardHead,
  Eyebrow,
  Icon,
  MetricIcon,
  SectionTitle,
} from "../components/ui";
import { useStore } from "../store";
import type { TabKey } from "../components/Shell";
import { cn } from "../utils/cn";

export default function Today({
  openVault,
  openDetail,
  go,
}: {
  openVault: (id: string) => void;
  openDetail: (k: string) => void;
  go: (t: TabKey) => void;
}) {
  const { vaults, streak, ritualDone, totalSaved, runwayDays, txns, baseline } = useStore();

  const weekGoal = Math.round(baseline * 0.4);
  const swept = ritualDone ? Math.round(baseline * 0.45) : 0;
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
  const taxPct = tax.target > 0 ? tax.saved / tax.target : 0;

  return (
    <div className="flex flex-col gap-4 px-3 pb-6">
      {/* ------------------------------ paycheck ------------------------------ */}
      <Card delay={40} onClick={() => openDetail("paycheck")}>
        <CardHead icon="banknote" tone="blue" title="Pay yourself" onClick={() => openDetail("paycheck")} />
        <div className="mt-2.5 flex items-end gap-2">
          <BigNumber value={money(baseline)} />
          <span className="pb-1.5 text-[12px] font-medium text-sub">monthly baseline</span>
        </div>
        <p className="mt-1 text-[12.5px] leading-snug text-sub">
          Smoothed regular wage — guaranteed steady pay lands in your account whether work was feast or famine.
        </p>
        <div className="-mx-1 mt-3">
          <Sparkline data={payYourselfSeries.map(() => baseline)} tone="blue" height={52} dots />
        </div>
        <div className="mt-1 flex items-center justify-between text-[11px] font-medium text-sub2">
          <span>Steady paycheck baseline</span>
          <span className="text-h-green font-semibold tnum">{money(baseline)} / mo</span>
        </div>
      </Card>


      {/* -------------------------------- rings ------------------------------- */}
      <Card delay={90} onClick={() => go("ritual")}>
        <div className="flex items-center gap-2">
          <MetricIcon glyph="clock" tone="indigo" />
          <span className="text-[13px] font-semibold tracking-tight text-sub">Sunday ritual</span>
          <span className="ml-auto flex items-center gap-1 rounded-full bg-h-orange/10 px-2 py-[3px] text-[10px] font-bold text-h-orange">
            <Icon name="flame" className="h-3 w-3" strokeWidth={2.2} />
            {streak} wk
          </span>
        </div>
        <div className="mt-3 flex items-center gap-4">
          <Rings
            size={124}
            segments={[
              { value: swept, goal: weekGoal, tone: "pink" },
              { value: tax.saved, goal: tax.target, tone: "orange" },
              { value: runwayDays, goal: 180, tone: "teal" },
            ]}
          />
          <div className="flex-1 space-y-2.5">
            {[
              {
                tone: "pink" as const,
                label: "Swept this week",
                value: `${money(swept)} / ${compact(weekGoal)}`,
                pct: swept / weekGoal,
              },
              {
                tone: "orange" as const,
                label: "Tax Pot filled",
                value: `${Math.round(taxPct * 100)}% of Q1`,
                pct: taxPct,
              },
              {
                tone: "teal" as const,
                label: "Runway banked",
                value: `${runwayDays} of 180 days`,
                pct: runwayDays / 180,
              },
            ].map((r) => (
              <div key={r.label}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-sub">
                    <i className="h-1.5 w-1.5 rounded-full" style={{ background: toneHex[r.tone] }} />
                    {r.label}
                  </span>
                  <span className="text-[11px] font-bold text-ink tnum">{Math.round(r.pct * 100)}%</span>
                </div>
                <div className="mt-1">
                  <Progress value={r.pct} tone={r.tone} height={4} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div
          className={cn(
            "mt-3.5 flex items-center justify-between rounded-[13px] px-3 py-2.5 text-[12.5px] font-semibold",
            ritualDone ? "bg-h-green/10 text-h-green" : "bg-ink text-white",
          )}
        >
          {ritualDone ? (
            <>
              <span className="flex items-center gap-1.5">
                <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} /> Tonight's sweep is done
              </span>
              <span className="text-[11px] opacity-70">Week {streak}</span>
            </>
          ) : (
            <>
              <span>{money(pendingIncome.total)} waiting to be set aside</span>
              <span className="flex items-center gap-1">
                Begin <Icon name="chevron" className="h-3 w-3" strokeWidth={3} />
              </span>
            </>
          )}
        </div>
      </Card>

      {/* ------------------------------ highlights ---------------------------- */}
      <div>
        <SectionTitle>Highlights</SectionTitle>
        <div className="no-scrollbar -mx-3 flex gap-3 overflow-x-auto px-3 pb-1">
          {highlights.map((h, i) => (
            <div
              key={h.title}
              className="rise w-[178px] shrink-0 rounded-[16px] bg-white p-3.5 shadow-[0_1px_1.5px_rgba(0,0,0,0.06)]"
              style={{ animationDelay: `${120 + i * 55}ms` }}
            >
              <MetricIcon glyph={h.glyph} tone={h.tone} />
              <p className="mt-2 text-[12px] font-semibold text-sub">{h.title}</p>
              <p className="text-[22px] font-bold leading-tight tracking-[-0.03em] text-ink tnum">
                {h.value}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-sub">{h.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ------------------------------- set aside ---------------------------- */}
      <div>
        <SectionTitle action="See All" onAction={() => go("jars")}>
          Set aside
        </SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          {vaults.slice(0, 4).map((v, i) => {
            const pct = v.saved / v.target;
            return (
              <Card key={v.id} delay={200 + i * 45} className="p-3.5" onClick={() => openVault(v.id)}>
                <div className="flex items-center justify-between">
                  <MetricIcon glyph={v.glyph} tone={v.tone} size="sm" />
                  <span className="text-[10px] font-bold text-sub2 tnum">{Math.round(pct * 100)}%</span>
                </div>
                <p className="mt-2.5 truncate text-[12.5px] font-bold tracking-tight text-ink">
                  {v.name}
                </p>
                <p className="text-[16px] font-bold tracking-[-0.02em] text-ink tnum">
                  {money(v.saved)}
                </p>
                <p className="mb-2 text-[10.5px] font-medium text-sub2 tnum">of {money(v.target)}</p>
                <Progress value={pct} tone={v.tone} height={5} delay={i * 60} />
              </Card>
            );
          })}
        </div>
      </div>

      {/* -------------------------------- income ------------------------------ */}
      <Card delay={330} onClick={() => openDetail("income")}>
        <CardHead icon="chart" tone="green" title="Income" onClick={() => openDetail("income")} />
        <div className="mt-2 flex items-end gap-2">
          <BigNumber value={money(txns.filter(x => x.kind === 'in').reduce((acc, x) => acc + x.amount, 0))} size="md" />
          <span className="pb-1 text-[12px] font-medium text-sub">this month</span>
        </div>
        <div className="mt-2.5">
          <Sparkline data={monthlyIncome.map((m) => m.v)} tone="green" height={64} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-medium">
          <span className="text-sub2">Apr</span>
          <span className="rounded-full bg-h-red/10 px-2 py-[2px] text-h-red">Dec was $1,260</span>
          <span className="text-sub2">Mar</span>
        </div>
      </Card>

      {/* -------------------------------- runway ------------------------------ */}
      <Card delay={380} onClick={() => openDetail("runway")}>
        <CardHead icon="wave" tone="teal" title="Runway" onClick={() => openDetail("runway")} />
        <div className="mt-2 flex items-end gap-2">
          <BigNumber value={String(runwayDays)} unit="days" />
        </div>
        <p className="mt-1 text-[12.5px] leading-snug text-sub">
          Months covered if every client went quiet tomorrow. You're{" "}
          <span className="font-semibold text-ink">0 days</span> from your 180-day floor.
        </p>
        <div className="-mx-1 mt-3">
          <AreaLine data={runwaySeries} tone="teal" height={104} />
        </div>
      </Card>

      {/* --------------------------------- pots ------------------------------- */}
      <Card delay={430}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MetricIcon glyph="jar" tone="purple" />
            <span className="text-[13px] font-semibold tracking-tight text-sub">Total set aside</span>
          </div>
          <span className="text-[11px] font-semibold text-sub2">{vaults.length} jars</span>
        </div>
        <BigNumber value={money(totalSaved)} className="mt-2.5" />
        <div className="mt-3">
          <StackedSplit
            height={10}
            parts={vaults.map((v) => ({ amount: v.saved, tone: v.tone }))}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
          {vaults.map((v) => (
            <span key={v.id} className="flex items-center gap-1.5 text-[10.5px] font-medium text-sub">
              <i className="h-2 w-2 rounded-full" style={{ background: toneHex[v.tone] }} />
              {v.name}
            </span>
          ))}
        </div>
      </Card>

      {/* ------------------------------- recent ------------------------------- */}
      <div>
        <SectionTitle action="All Activity" onAction={() => go("activity")}>
          Recent
        </SectionTitle>
        <Card delay={470} className="divide-y divide-sep px-0 py-0">
          {txns.length === 0 ? (
            <div className="py-7 px-4 text-center">
              <p className="text-[13px] font-semibold text-sub">No transactions yet</p>
              <p className="text-[11.5px] text-sub2 mt-0.5">
                Complete a ritual sweep or pay yourself to see events appear here.
              </p>
            </div>
          ) : (
            txns.slice(0, 3).map((t) => (
              <div key={t.id} className="flex items-center gap-3 px-4 py-3">
                <MetricIcon glyph={t.glyph} tone={t.tone} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold tracking-tight text-ink">{t.label}</p>
                  <p className="truncate text-[11px] text-sub">{t.sub}</p>
                </div>
                <span
                  className={cn(
                    "text-[13.5px] font-bold tnum",
                    t.amount > 0 ? "text-h-green" : "text-ink",
                  )}
                >
                  {money(t.amount, { sign: t.amount > 0 })}
                </span>
              </div>
            ))
          )}
        </Card>
      </div>

      <Eyebrow>Basin · Personalized Freelancer Neobank</Eyebrow>
    </div>
  );
}

