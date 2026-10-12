import { useEffect, useState } from "react";
import { money, monthlyIncome, runwaySeries, drawSeries, compact, type Vault } from "../data";
import { AreaLine, BarChart, Progress, Sparkline } from "../components/charts";
import {
  BigNumber,
  Card,
  Icon,
  MetricIcon,
  Segmented,
  Sheet,
  Stepper,
} from "../components/ui";
import { useStore } from "../store";
import { cn } from "../utils/cn";

const quick = [50, 100, 250];

export function VaultSheet({ vault: incoming, onClose }: { vault: Vault | null; onClose: () => void }) {
  const { topUp, setRate } = useStore();
  const [flash, setFlash] = useState<number | null>(null);
  const [last, setLast] = useState<Vault | null>(incoming);
  useEffect(() => {
    if (incoming) setLast(incoming);
  }, [incoming]);
  if (!incoming && !last) return null;

  const vault = incoming ?? last!;
  const pct = vault.saved / vault.target;
  const weekly = Math.round((vault.rate / 100) * 4820);
  const remaining = Math.max(vault.target - vault.saved, 0);
  const weeksLeft = weekly > 0 ? Math.ceil(remaining / weekly) : 0;

  return (
    <Sheet open={!!incoming} onClose={onClose} title={vault.name}>
      <div className="space-y-3">
        <Card>
          <div className="flex items-center gap-3">
            <MetricIcon glyph={vault.glyph} tone={vault.tone} size="lg" />
            <div>
              <p className="text-[15px] font-bold tracking-[-0.02em] text-ink">{vault.name}</p>
              <p className="text-[11.5px] text-sub">{vault.cadence}</p>
            </div>
            <span className="ml-auto text-[22px] font-bold tracking-[-0.03em] text-ink tnum">
              {Math.round(pct * 100)}%
            </span>
          </div>
          <div className="mt-3.5">
            <BigNumber value={money(vault.saved)} />
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-[12px] font-medium text-sub tnum">target {money(vault.target)}</span>
            <span className="text-[12px] font-semibold text-sub2 tnum">
              {pct >= 1 ? "Fully funded" : `${money(remaining)} to go`}
            </span>
          </div>
          <div className="mt-2.5">
            <Progress value={pct} tone={vault.tone} height={9} />
          </div>
        </Card>

        <Card delay={50}>
          <p className="pb-1 text-[11px] font-semibold uppercase tracking-[0.07em] text-sub2">
            Top up now
          </p>
          <div className="flex gap-2">
            {quick.map((q) => (
              <button
                key={q}
                onClick={() => {
                  topUp(vault.id, q);
                  setFlash(q);
                  setTimeout(() => setFlash(null), 1200);
                }}
                className={cn(
                  "press flex-1 rounded-[13px] py-3 text-[13.5px] font-bold transition",
                  flash === q ? "bg-h-green text-white" : "bg-black/[0.055] text-ink",
                )}
              >
                +${q}
              </button>
            ))}
          </div>
          {flash != null && (
            <p className="fade mt-2.5 text-center text-[12px] font-semibold text-h-green">
              ${flash} moved in · streak of good decisions
            </p>
          )}
        </Card>

        <Card delay={90}>
          <p className="pb-2 text-[11px] font-semibold uppercase tracking-[0.07em] text-sub2">
            Growth
          </p>
          <Sparkline data={vault.history} tone={vault.tone} height={90} dots />
          <div className="mt-2 flex justify-between text-[11px] font-medium text-sub2">
            <span>8 weeks ago</span>
            <span className="text-h-green font-semibold">
              {vault.history[7] - vault.history[0] >= 0 ? "+" : ""}
              {money(vault.history[7] - vault.history[0])}
            </span>
            <span>now</span>
          </div>
        </Card>

        <Card delay={120}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold text-ink">Share of each invoice</p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-sub tnum">
                {vault.rate}% of this week's {money(4820)} ≈{" "}
                <span className="font-bold text-ink">{money(weekly)}</span> every Sunday
              </p>
            </div>
            <Stepper
              value={vault.rate}
              onChange={(v) => setRate(vault.id, v)}
              min={0}
              max={40}
            />
          </div>
          <div className="mt-3 rounded-[12px] bg-black/[0.035] px-3 py-2.5 text-[11.5px] leading-snug text-sub">
            At this pace the jar fills in{" "}
            <span className="font-bold text-ink tnum">
              {pct >= 1 ? "0" : weeksLeft} more sweeps
            </span>
            . Nudging it to {Math.min(vault.rate + 3, 40)}% would take{" "}
            {Math.max(Math.ceil(remaining / Math.round((Math.min(vault.rate + 3, 40) / 100) * 4820)), 0)}{" "}
            instead.
          </div>
        </Card>

        <Card delay={150}>
          <p className="pb-1 text-[11px] font-semibold uppercase tracking-[0.07em] text-sub2">
            Milestones
          </p>
          <div className="mt-1 space-y-2.5">
            {[
              ["First $500 swept", vault.saved >= 500],
              ["Halfway", pct >= 0.5],
              ["Covered a full quarter", vault.saved >= vault.target * 0.75],
              ["Jar full", pct >= 1],
            ].map(([label, done]) => (
              <div key={label as string} className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-full",
                    done ? "bg-h-green text-white" : "bg-black/[0.06] text-transparent",
                  )}
                >
                  <Icon name="check" className="h-3 w-3" strokeWidth={3.2} />
                </span>
                <span
                  className={cn(
                    "text-[12.5px]",
                    done ? "font-semibold text-ink" : "text-sub",
                  )}
                >
                  {label as string}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card delay={180} className="bg-black/[0.03]">
          <p className="text-[12px] leading-relaxed text-sub">
            <span className="font-semibold text-ink">Why this jar exists — </span>
            {vault.note}
          </p>
        </Card>

        <div className="flex gap-2 pb-2">
          <button
            onClick={() => {
              topUp(vault.id, remaining);
              onClose();
            }}
            className="press flex-1 rounded-[14px] bg-ink py-3.5 text-[14px] font-bold text-white"
          >
            Fill it to {money(vault.target)}
          </button>
          <button
            onClick={onClose}
            className="press rounded-[14px] bg-black/[0.06] px-5 py-3.5 text-[14px] font-semibold text-sub"
          >
            Close
          </button>
        </div>
      </div>
    </Sheet>
  );
}

/* ----------------------------- metric details ----------------------------- */

function Fact({ k, v, tone }: { k: string; v: string; tone?: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-sep py-2.5 last:border-0">
      <span className="text-[12.5px] text-sub">{k}</span>
      <span className={cn("text-[13px] font-bold text-ink tnum", tone)}>{v}</span>
    </div>
  );
}

export function MetricSheet({
  kind,
  onClose,
}: {
  kind: string | null;
  onClose: () => void;
}) {
  const { payYourself, runwayDays, baseline, vaults } = useStore();
  const [p, setP] = useState("Year");

  const meta: Record<
    string,
    { title: string; tone: "blue" | "green" | "teal"; icon: string; blurb: string }
  > = {
    paycheck: {
      title: "Pay yourself",
      tone: "blue",
      icon: "banknote",
      blurb:
        "Basin replaces your invoices with a wage. Every Sunday the surplus is swept into jars, and on the 1st you're paid the same amount — rain or shine.",
    },
    income: {
      title: "Income",
      tone: "green",
      icon: "chart",
      blurb:
        "Gross client money that landed in Basin. Set-asides are taken before this ever touches your spending balance.",
    },
    runway: {
      title: "Runway",
      tone: "teal",
      icon: "wave",
      blurb:
        "How many days your jars and balance could pay your wage with zero new income. The single most calming number in freelance banking.",
    },
  };

  const m = kind ? meta[kind] : null;
  if (!kind || !m) return null;

  return (
    <Sheet open={!!kind} onClose={onClose} title={m.title}>
      <div className="space-y-3">
        <Card>
          <div className="flex items-center gap-2">
            <MetricIcon glyph={m.icon} tone={m.tone} />
            <span className="text-[13px] font-semibold text-sub">{m.title}</span>
            <span className="ml-auto text-[11px] font-semibold text-sub2">Basin · 2026</span>
          </div>
          <div className="mt-3">
            <Segmented options={["Month", "Year"] as const} value={p} onChange={setP} />
          </div>
          <div className="mt-3">
            {kind === "paycheck" && (
              <>
                <BigNumber value={money(baseline)} unit="monthly" />
                <div className="-mx-1 mt-3">
                  <AreaLine data={drawSeries} tone="blue" height={132} labels={["Apr", "Jul", "Nov", "Mar"]} flat />
                </div>
              </>
            )}
            {kind === "income" && (
              <>
                <BigNumber
                  value={money(
                    p === "Month"
                      ? [1600, 970, 2400, 4820].reduce((s, x) => s + x, 0)
                      : monthlyIncome.reduce((s, x) => s + x.v, 0),
                  )}
                  size="md"
                  unit={p === "Month" ? "this month" : "12 months"}
                />
                <div className="mt-3">
                  <BarChart
                    data={
                      p === "Month"
                        ? [1600, 970, 2400, 4820]
                        : monthlyIncome.map((x) => x.v)
                    }
                    labels={
                      p === "Month"
                        ? ["W1", "W2", "W3", "W4"]
                        : monthlyIncome.map((x) => x.m)
                    }
                    tone="green"
                    height={132}
                    average={p === "Month" ? 2450 : 4268}
                  />
                </div>
              </>
            )}
            {kind === "runway" && (
              <>
                <BigNumber value={String(runwayDays)} unit="days" />
                <div className="-mx-1 mt-3">
                  <AreaLine data={runwaySeries} tone="teal" height={132} labels={["Dec", "Jan", "Feb", "Mar"]} />
                </div>
              </>
            )}
          </div>
        </Card>

        <Card delay={60}>
          <p className="text-[12.5px] leading-relaxed text-sub">{m.blurb}</p>
        </Card>

        <Card delay={90} className="px-4">
          {kind === "paycheck" && (
            <>
              <Fact k="Next draw" v="1 Apr" />
              <Fact k="Method" v="6-mo avg − obligations" />
              <Fact k="Funded from" v={`${vaults.length} jars`} />
              <Fact k="Missed a draw?" v="Never, in 8 months" tone="text-h-green" />
            </>
          )}
          {kind === "income" && (
            <>
              <Fact k="Monthly average" v={money(4268)} />
              <Fact k="Best month" v={`${money(9820)} · Oct`} />
              <Fact k="Quietest month" v={`${money(1260)} · Dec`} tone="text-h-orange" />
              <Fact k="Top client share" v="41%" />
              <Fact k="Set aside before spending" v={money(14260)} tone="text-h-indigo" />
            </>
          )}
          {kind === "runway" && (
            <>
              <Fact k="Days of runway" v={`${runwayDays} days`} />
              <Fact k="Covers you until" v="late July" />
              <Fact k="If clients paid 50% slower" v={`${Math.round(runwayDays * 0.72)} days`} tone="text-h-orange" />
              <Fact k="180-day goal" v={`${Math.round((runwayDays / 180) * 100)}% funded`} tone="text-h-teal" />
            </>
          )}
        </Card>

        {kind === "paycheck" && (
          <button
            onClick={() => {
              payYourself();
              onClose();
            }}
            className="press mb-2 w-full rounded-[15px] bg-h-blue py-4 text-[15px] font-bold text-white shadow-[0_10px_26px_-12px_rgba(0,122,255,0.9)]"
          >
            Pay me {money(baseline)} now
          </button>
        )}

        {kind === "runway" && (
          <Card delay={120} className="bg-h-teal/[0.08]">
            <p className="text-[12px] leading-relaxed text-sub">
              <span className="font-semibold text-ink">Slow-season playbook — </span>
              if runway drops under 60 days, Basin pauses your gear and travel jars, keeps tax and
              rent flowing, and offers a {compact(1200)} bridge at 0% from your own Famine Fund
              instead of a credit line.
            </p>
          </Card>
        )}
      </div>
    </Sheet>
  );
}
