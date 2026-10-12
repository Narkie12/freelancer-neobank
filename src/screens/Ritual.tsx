import { useEffect, useMemo, useState } from "react";
import { money, pendingIncome, toneHex } from "../data";
import { Rings, StackedSplit } from "../components/charts";
import { BigNumber, Card, Icon, MetricIcon, Stepper } from "../components/ui";
import { useStore } from "../store";
import { cn } from "../utils/cn";
import type { TabKey } from "../components/Shell";

type Phase = "idle" | "adjust" | "sweeping" | "done";

export default function Ritual({ go }: { go: (t: TabKey) => void }) {
  const { vaults, streak, ritualDone, allocate, runwayDays } = useStore();
  const [phase, setPhase] = useState<Phase>("idle");
  const [rates, setRates] = useState<Record<string, number>>({});
  const [preset, setPreset] = useState("My rules");

  const income = pendingIncome.total;

  useEffect(() => {
    if (phase !== "sweeping") return;
    const t = setTimeout(() => setPhase("done"), 1750);
    return () => clearTimeout(t);
  }, [phase]);

  const amounts = useMemo(() => {
    const out: Record<string, number> = {};
    vaults.forEach((v) => {
      out[v.id] = Math.round(((rates[v.id] ?? v.rate) / 100) * income);
    });
    return out;
  }, [rates, vaults, income]);

  const totalAllocated = Object.values(amounts).reduce((s, v) => s + v, 0);
  const remainder = income - totalAllocated;
  const activeCount = vaults.filter((v) => amounts[v.id] > 0).length;

  const start = () => {
    const init: Record<string, number> = {};
    vaults.forEach((v) => (init[v.id] = v.rate));
    setRates(init);
    setPhase("adjust");
  };

  const bump = (id: string, d: number) =>
    setRates((r) => ({ ...r, [id]: Math.max(0, Math.min(60, (r[id] ?? 0) + d)) }));

  const applyPreset = (name: string) => {
    setPreset(name);
    if (name === "My rules") {
      const init: Record<string, number> = {};
      vaults.forEach((v) => (init[v.id] = v.rate));
      setRates(init);
    } else if (name === "Heavy tax") {
      setRates({ tax: 34, floor: 22, famine: 16, gear: 4, breather: 3, lisbon: 3 });
    } else if (name === "Feast week") {
      setRates({ tax: 28, floor: 18, famine: 30, gear: 8, breather: 6, lisbon: 10 });
    } else if (name === "Lean week") {
      setRates({ tax: 28, floor: 24, famine: 8, gear: 0, breather: 2, lisbon: 0 });
    }
  };

  const presets = ["My rules", "Heavy tax", "Feast week", "Lean week"];

  /* ------------------------------ sweeping FX ----------------------------- */
  if (phase === "sweeping") {
    return (
      <div className="flex h-full flex-col items-center justify-center px-8 text-center">
        <div className="relative mb-8 h-40 w-40">
          <div className="absolute inset-0 rounded-full bg-h-indigo/20 blur-2xl breathe" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="pop grid h-28 w-28 place-items-center rounded-[34px] bg-gradient-to-br from-h-indigo to-h-blue text-[46px] shadow-2xl shadow-indigo-500/30">
              🫙
            </div>
          </div>
          {Array.from({ length: 7 }).map((_, i) => (
            <span
              key={i}
              className="coin absolute top-0 text-[15px]"
              style={{ left: `${12 + i * 12}%`, animationDelay: `${i * 130}ms` }}
            >
              🪙
            </span>
          ))}
        </div>
        <p className="text-[22px] font-bold tracking-[-0.03em] text-ink">
          Sweeping {money(totalAllocated)}
        </p>
        <p className="mt-1.5 text-[13.5px] text-sub">
          Splitting across {activeCount} jars, exactly as you ruled.
        </p>
        <div className="mt-7 w-full max-w-[220px]">
          <StackedSplit
            height={12}
            parts={vaults.filter((v) => amounts[v.id] > 0).map((v) => ({ amount: amounts[v.id], tone: v.tone }))}
          />
        </div>
      </div>
    );
  }

  /* -------------------------------- done ---------------------------------- */
  if (phase === "done") {
    return (
      <div className="relative flex h-full flex-col items-center justify-center px-7 text-center">
        <div className="pointer-events-none absolute inset-x-0 top-16 h-64">
          {Array.from({ length: 26 }).map((_, i) => (
            <span
              key={i}
              className="confetti absolute h-2 w-2 rounded-[2px]"
              style={
                {
                  left: `${(i * 3.8) % 100}%`,
                  background: toneHex[vaults[i % vaults.length].tone],
                  ["--dx" as string]: `${(i % 2 ? 1 : -1) * (18 + (i % 5) * 16)}px`,
                  ["--rot" as string]: `${360 + i * 40}deg`,
                  animationDelay: `${(i % 8) * 90}ms`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <div className="pop grid h-24 w-24 place-items-center rounded-full bg-h-green shadow-[0_16px_40px_-12px_rgba(52,199,89,0.7)]">
          <Icon name="check" className="h-11 w-11 text-white" strokeWidth={3} />
        </div>
        <h2 className="mt-6 text-[27px] font-bold tracking-[-0.035em] text-ink">Ritual complete</h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-sub">
          {money(totalAllocated)} set aside across {activeCount} jars. Streak intact —{" "}
          <span className="font-semibold text-ink">{streak} weeks</span>.
        </p>
        <Card className="mt-7 w-full text-left" delay={220}>
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-sub">{vaults[0]?.name ?? "Jars"}</span>
            <span className="text-[12px] font-bold text-ink tnum">
              {money(vaults[0]?.saved ?? 0)} · {vaults[0]?.target ? Math.round(((vaults[0]?.saved ?? 0) / vaults[0].target) * 100) : 0}%
            </span>
          </div>
          <div className="my-2.5 h-[1px] bg-sep" />
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-sub">Runway</span>
            <span className="text-[12px] font-bold text-ink tnum">{runwayDays} days</span>
          </div>
        </Card>

        <div className="mt-7 flex w-full gap-3">
          <button
            onClick={() => {
              setPhase("idle");
              go("jars");
            }}
            className="press flex-1 rounded-[14px] bg-black/[0.06] py-3.5 text-[14px] font-semibold text-ink"
          >
            See my jars
          </button>
          <button
            onClick={() => setPhase("idle")}
            className="press flex-1 rounded-[14px] bg-ink py-3.5 text-[14px] font-semibold text-white"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  /* --------------------------------- idle --------------------------------- */
  if (phase === "idle") {
    return (
      <div className="flex flex-col gap-4 px-3 pb-6">
        <Card className="overflow-hidden bg-gradient-to-br from-[#1b1e2b] to-[#0f121c] p-0 text-white">
          <div className="relative p-5">
            <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-h-indigo/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-8 h-40 w-40 rounded-full bg-h-teal/30 blur-3xl" />
            <div className="relative flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-white/80">
                <span className="h-1.5 w-1.5 rounded-full bg-h-green" /> Sunday · 8:00 pm
              </span>
              <span className="ml-auto flex items-center gap-1 text-[11px] font-bold text-h-orange">
                <Icon name="flame" className="h-3.5 w-3.5" strokeWidth={2.3} /> {streak}-week streak
              </span>
            </div>
            <h2 className="relative mt-5 text-[28px] font-bold leading-[1.08] tracking-[-0.04em]">
              {ritualDone ? "Tonight's sweep is done." : "Put this week away."}
            </h2>
            <p className="relative mt-2 max-w-[280px] text-[13px] leading-relaxed text-white/55">
              {ritualDone
                ? "You're ahead of the quarter. Next sweep opens Sunday at 8."
                : "Ninety seconds now, and the rest of the month doesn't depend on your clients replying."}
            </p>
            <div className="relative mt-5 flex items-end gap-4">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-white/40">
                  Ready to sweep
                </p>
                <p className="text-[36px] font-bold leading-none tracking-[-0.04em] tnum">
                  {money(income)}
                </p>
                <p className="mt-1 text-[11.5px] text-white/45 tnum">
                  {pendingIncome.invoices} invoices · 3 clients
                </p>
              </div>
              <div className="ml-auto">
                <Rings
                  size={78}
                  thickness={9}
                  segments={[
                    { value: ritualDone ? 1832 : 0, goal: 1450, tone: "pink" },
                    { value: vaults[0]?.saved ?? 0, goal: vaults[0]?.target ?? 1000, tone: "orange" },
                    { value: runwayDays, goal: 180, tone: "teal" },
                  ]}
                />

              </div>
            </div>
            <button
              onClick={start}
              className="press relative mt-5 w-full rounded-[15px] bg-white py-3.5 text-[15px] font-bold text-ink"
            >
              {ritualDone ? "Run an extra sweep" : "Begin the ritual"}
            </button>
          </div>
        </Card>

        {/* invoices landed */}
        <div>
          <p className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-sub2">
            Landed since last Sunday
          </p>
          <Card className="divide-y divide-sep px-0 py-0" delay={60}>
            {pendingIncome.sources.map((s) => (
              <div key={s.name} className="flex items-center gap-3 px-4 py-3">
                <MetricIcon glyph="arrowDown" tone="green" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold tracking-tight text-ink">{s.name}</p>
                  <p className="text-[11px] text-sub">{s.sub}</p>
                </div>
                <span className="text-[14px] font-bold text-ink tnum">{money(s.amount)}</span>
              </div>
            ))}
            <div className="flex items-center gap-3 bg-black/[0.015] px-4 py-3">
              <MetricIcon glyph="target" tone="blue" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold tracking-tight text-ink">Pay yourself first</p>
                <p className="text-[11px] text-sub">$2,850 baseline draw · 7 Mar</p>
              </div>
              <span className="text-[14px] font-bold text-h-blue tnum">−{money(2850)}</span>
            </div>
          </Card>
        </div>

        {/* how it splits by default */}
        <Card delay={110}>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold tracking-tight text-sub">Your default rules</span>
            <span className="text-[11px] font-semibold text-h-blue">86% swept</span>
          </div>
          <div className="mt-3">
            <StackedSplit height={12} parts={vaults.map((v) => ({ amount: v.rate, tone: v.tone }))} />
          </div>
          <div className="mt-3.5 space-y-2.5">
            {vaults.map((v) => (
              <div key={v.id} className="flex items-center gap-2.5">
                <i className="h-2.5 w-2.5 rounded-[3px]" style={{ background: toneHex[v.tone] }} />
                <span className="flex-1 truncate text-[12.5px] font-medium text-ink">{v.name}</span>
                <span className="text-[12px] font-semibold text-sub tnum">{v.rate}%</span>
                <span className="w-[62px] text-right text-[12.5px] font-bold text-ink tnum">
                  {money(Math.round((v.rate / 100) * income))}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card delay={150} className="bg-h-orange/[0.07]">
          <div className="flex gap-3">
            <span className="text-[18px]">🧠</span>
            <div>
              <p className="text-[13px] font-bold tracking-tight text-ink">Why 8pm on a Sunday?</p>
              <p className="mt-1 text-[12px] leading-relaxed text-sub">
                Money decisions stick when they're attached to a moment you already repeat. Basin
                nudges you once a week, never daily — irregular income needs a rhythm, not a
                dashboard you dread opening.
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  /* ------------------------------- adjust --------------------------------- */
  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 px-3 pb-2">
        <div className="rounded-[18px] bg-white p-4 shadow-[0_1px_1.5px_rgba(0,0,0,0.06)]">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sub2">
                Income this week
              </p>
              <BigNumber value={money(income)} size="md" className="mt-0.5" />
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sub2">
                Unassigned
              </p>
              <p
                className={cn(
                  "mt-0.5 text-[22px] font-bold tracking-[-0.03em] tnum",
                  remainder === 0 ? "text-h-green" : "text-sub",
                )}
              >
                {money(Math.max(remainder, 0))}
              </p>
            </div>
          </div>
          <div className="mt-3">
            <StackedSplit
              height={13}
              parts={[
                ...vaults.filter((v) => amounts[v.id] > 0).map((v) => ({ amount: amounts[v.id], tone: v.tone })),
                ...(remainder > 0 ? [{ amount: remainder, tone: "yellow" as const }] : []),
              ]}
            />
          </div>
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
            {presets.map((p) => (
              <button
                key={p}
                onClick={() => applyPreset(p)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition",
                  preset === p ? "bg-ink text-white" : "bg-black/[0.06] text-sub",
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4">
        <Card className="divide-y divide-sep px-0 py-0">
          {vaults.map((v) => (
            <div key={v.id} className="flex items-center gap-3 px-4 py-3">
              <MetricIcon glyph={v.glyph} tone={v.tone} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-semibold tracking-tight text-ink">{v.name}</p>
                <p className="text-[11px] text-sub tnum">
                  {money(v.saved)} of {money(v.target)}
                </p>
              </div>
              <span className="w-[64px] text-right text-[13.5px] font-bold text-ink tnum">
                {money(amounts[v.id])}
              </span>
              <Stepper
                value={rates[v.id] ?? v.rate}
                onChange={(nv) => {
                  setPreset("Custom");
                  setRates((r) => ({ ...r, [v.id]: nv }));
                }}
                min={0}
                max={60}
              />
            </div>
          ))}
        </Card>

        {remainder > 0 && (
          <Card className="mt-3" delay={40}>
            <div className="flex items-center gap-3">
              <MetricIcon glyph="sparkle" tone="yellow" />
              <div className="flex-1">
                <p className="text-[13px] font-semibold text-ink">Send {money(remainder)} to Famine Fund?</p>
                <p className="text-[11.5px] text-sub">Every unassigned dollar extends your runway.</p>
              </div>
              <button
                onClick={() => bump("famine", Math.round((remainder / income) * 100))}
                className="press rounded-full bg-h-teal px-3.5 py-2 text-[12px] font-bold text-white"
              >
                Balance it
              </button>
            </div>
          </Card>
        )}

        <p className="mt-4 px-2 text-center text-[11px] leading-relaxed text-sub2">
          Sweeps are instant, internal and reversible for 24 hours. Nothing leaves Basin.
        </p>
      </div>

      <div className="shrink-0 border-t border-black/[0.07] bg-white/85 px-3 pb-2 pt-3 backdrop-blur-xl">
        <button
          onClick={() => {
            setPhase("sweeping");
            allocate(
              vaults.map((v) => ({ id: v.id, amount: amounts[v.id], rate: rates[v.id] ?? v.rate })),
              totalAllocated,
            );
          }}
          className="press w-full rounded-[15px] bg-h-green py-4 text-[15.5px] font-bold text-white shadow-[0_10px_26px_-10px_rgba(52,199,89,0.8)]"
        >
          Set aside {money(totalAllocated)}
        </button>
      </div>

    </div>
  );
}
