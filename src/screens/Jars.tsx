import { useState } from "react";
import { money } from "../data";
import { Progress, StackedSplit } from "../components/charts";
import { BigNumber, Card, Icon, MetricIcon, SectionTitle, Sheet, Stepper } from "../components/ui";
import { useStore } from "../store";
import { cn } from "../utils/cn";

const glyphChoices = ["🎯", "🏡", "🚲", "🎸", "🐶", "🦷", "💾", "🎁", "📚", "🧘"];

export default function Jars({
  openVault,
}: {
  openVault: (id: string) => void;
}) {
  const { vaults, totalSaved, addVault } = useStore();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [glyph, setGlyph] = useState("🎯");
  const [target, setTarget] = useState(1500);
  const [rate, setRate] = useState(5);

  const totalRate = vaults.reduce((s, v) => s + v.rate, 0);

  return (
    <div className="flex flex-col gap-4 px-3 pb-6">
      <Card delay={40}>
        <div className="flex items-center gap-2">
          <MetricIcon glyph="jar" tone="purple" />
          <span className="text-[13px] font-semibold tracking-tight text-sub">Set aside</span>
          <span className="ml-auto rounded-full bg-h-green/10 px-2 py-[3px] text-[10px] font-bold text-h-green">
            {vaults.length} jars
          </span>
        </div>
        <BigNumber value={money(totalSaved)} className="mt-2.5" />
        <p className="mt-1 text-[12.5px] text-sub">
          Squirrelled away from {totalRate}% of every invoice that clears. This is money you've
          already decided not to spend.
        </p>
        <div className="mt-3.5">
          <StackedSplit height={12} parts={vaults.map((v) => ({ amount: v.saved, tone: v.tone }))} />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            ["Swept", money(totalSaved), "this year"],
            ["Jars full", `${vaults.filter((v) => v.saved >= v.target).length} of ${vaults.length}`, "at target"],
            ["Auto-split", `${totalRate}%`, "of income"],
          ].map(([a, b, c]) => (
            <div key={a} className="rounded-[12px] bg-black/[0.035] py-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-sub2">{a}</p>
              <p className="text-[15px] font-bold tracking-[-0.02em] text-ink tnum">{b}</p>
              <p className="text-[10px] text-sub2">{c}</p>
            </div>
          ))}
        </div>
      </Card>

      <SectionTitle action="Rules" >Jars</SectionTitle>

      <Card className="divide-y divide-sep px-0 py-0" delay={80}>
        {vaults.map((v) => {
          const pct = v.saved / v.target;
          const full = pct >= 1;
          return (
            <button
              key={v.id}
              onClick={() => openVault(v.id)}
              className="press flex w-full items-center gap-3 px-4 py-3.5 text-left"
            >
              <MetricIcon glyph={v.glyph} tone={v.tone} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-[14px] font-semibold tracking-tight text-ink">{v.name}</p>
                  {full && (
                    <span className="rounded-full bg-h-green/12 px-1.5 py-[1px] text-[9px] font-bold text-h-green">
                      FULL
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] text-sub">{v.cadence}</p>
                <div className="mt-1.5 max-w-[190px]">
                  <Progress value={pct} tone={v.tone} height={4} />
                </div>
              </div>
              <div className="text-right">
                <p className="text-[14.5px] font-bold tracking-[-0.02em] text-ink tnum">
                  {money(v.saved)}
                </p>
                <p className="text-[10.5px] font-medium text-sub2 tnum">
                  {Math.round(pct * 100)}% · {money(v.target)}
                </p>
              </div>
              <Icon name="chevron" className="h-3.5 w-3.5 shrink-0 text-sub2" strokeWidth={2.6} />
            </button>
          );
        })}
      </Card>

      <button
        onClick={() => setCreating(true)}
        className="press flex items-center justify-center gap-2 rounded-[16px] border-[1.5px] border-dashed border-black/15 bg-white/60 py-3.5 text-[13.5px] font-semibold text-sub"
      >
        <Icon name="plus" className="h-3.5 w-3.5" strokeWidth={2.6} />
        Start a new jar
      </button>

      <Card delay={130} className="bg-ink text-white">
        <div className="flex items-start gap-3">
          <span className="text-[19px]">🫙</span>
          <div>
            <p className="text-[13.5px] font-bold tracking-tight">A jar is a promise with a percentage</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-white/55">
              Jars don't take a fixed amount — they take a share. Big invoice, bigger sweep. Silent
              month, smaller sweep. Your promises scale with reality instead of breaking against it.
            </p>
          </div>
        </div>
      </Card>

      {/* ------------------------------- create ------------------------------- */}
      <Sheet open={creating} onClose={() => setCreating(false)} title="New jar">
        <div className="space-y-3">
          <Card className="p-3.5">
            <p className="pb-2 text-[11px] font-semibold uppercase tracking-[0.07em] text-sub2">
              What's it for?
            </p>
            <div className="flex flex-wrap gap-2">
              {glyphChoices.map((g) => (
                <button
                  key={g}
                  onClick={() => setGlyph(g)}
                  className={cn(
                    "press grid h-9 w-9 place-items-center rounded-[11px] text-[17px] transition",
                    glyph === g ? "bg-h-blue/12 ring-[1.5px] ring-h-blue" : "bg-black/[0.045]",
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. New laptop, Dental, Quiet Jan"
              className="mt-3 w-full rounded-[12px] bg-black/[0.04] px-3.5 py-3 text-[14px] font-medium text-ink outline-none placeholder:text-sub2 focus:ring-2 focus:ring-h-blue/40"
            />
          </Card>

          <Card className="p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] font-semibold text-ink">Target</p>
                <p className="text-[11px] text-sub">The number that means “done”.</p>
              </div>
              <Stepper
                value={target}
                onChange={setTarget}
                step={250}
                min={100}
                max={20000}
                suffix=""
              />
            </div>
            <div className="my-3 h-[1px] bg-sep" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] font-semibold text-ink">Share of each invoice</p>
                <p className="text-[11px] text-sub">
                  {rate}% of $4,820 ≈ {money(Math.round((rate / 100) * 4820))} a week
                </p>
              </div>
              <Stepper value={rate} onChange={setRate} step={1} min={0} max={40} />
            </div>
          </Card>

          <button
            disabled={!name.trim()}
            onClick={() => {
              addVault({ name: name.trim(), glyph, target, rate });
              setName("");
              setCreating(false);
            }}
            className={cn(
              "w-full rounded-[15px] py-4 text-[15px] font-bold transition",
              name.trim() ? "bg-h-blue text-white" : "bg-black/[0.07] text-sub2",
            )}
          >
            Create jar
          </button>
          <p className="pb-2 text-center text-[11px] text-sub2">
            New jars start empty and join Sunday's sweep immediately.
          </p>
        </div>
      </Sheet>
    </div>
  );
}
