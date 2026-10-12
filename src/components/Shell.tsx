import type { ReactNode } from "react";
import { Icon } from "./ui";
import { cn } from "../utils/cn";

export type TabKey = "today" | "ritual" | "jars" | "activity" | "trends";

const tabs: { key: TabKey; label: string; icon: string }[] = [
  { key: "today", label: "Today", icon: "sparkle" },
  { key: "ritual", label: "Ritual", icon: "clock" },
  { key: "jars", label: "Set Aside", icon: "jar" },
  { key: "activity", label: "Activity", icon: "list" },
  { key: "trends", label: "Trends", icon: "chart" },
];

export function TabBar({
  active,
  onChange,
  badge,
}: {
  active: TabKey;
  onChange: (t: TabKey) => void;
  badge?: number;
}) {
  return (
    <div className="relative z-30 shrink-0 border-t border-black/10 bg-white/80 backdrop-blur-2xl">
      <div className="flex items-stretch px-1.5 pb-0.5 pt-1.5">
        {tabs.map((t) => {
          const on = active === t.key;
          return (
            <button
              key={t.key}
              onClick={() => onChange(t.key)}
              className="press relative flex flex-1 flex-col items-center gap-[3px] rounded-xl py-1.5"
              style={{ color: on ? "#007AFF" : "#9a9aa0" }}
            >
              <div className="relative">
                <Icon name={t.icon} className="h-[22px] w-[22px]" strokeWidth={on ? 2.2 : 1.8} />
                {t.key === "ritual" && badge ? (
                  <span className="absolute -right-2 -top-1.5 grid h-[15px] min-w-[15px] place-items-center rounded-full bg-h-red px-[3px] text-[9px] font-bold text-white">
                    {badge}
                  </span>
                ) : null}
              </div>
              <span className={cn("text-[9.5px] tracking-tight", on ? "font-bold" : "font-medium")}>
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#07090f]">
      {/* ambient backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-[-10%] h-[520px] w-[520px] rounded-full bg-h-indigo/25 blur-[130px]" />
        <div className="absolute bottom-[-15%] right-[-10%] h-[560px] w-[560px] rounded-full bg-h-teal/20 blur-[140px]" />
        <div className="absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-h-pink/10 blur-[150px]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
            backgroundSize: "46px 46px",
          }}
        />
      </div>

      <BrandRail />

      <div className="relative z-10 my-0 h-[100dvh] w-full shrink-0 sm:my-6 sm:h-[min(844px,calc(100dvh-3rem))] sm:w-[402px]">
        <div className="relative h-full w-full overflow-hidden bg-grouped sm:rounded-[52px] sm:shadow-[0_0_0_11px_#0d0f14,0_0_0_13px_#2a2d34,0_50px_90px_-30px_rgba(0,0,0,0.9)]">
          {children}
        </div>
      </div>
    </div>
  );
}

function BrandRail() {
  return (
    <aside className="pointer-events-none absolute left-[max(3rem,6%)] top-1/2 z-10 hidden max-w-[330px] -translate-y-1/2 xl:block">
      <div className="mb-5 flex items-center gap-2.5">
        <div className="grid h-10 w-10 place-items-center rounded-[13px] bg-gradient-to-br from-h-teal to-h-blue shadow-lg shadow-teal-500/20">
          <Icon name="jar" className="h-5 w-5 text-white" strokeWidth={1.7} />
        </div>
        <div>
          <p className="text-[19px] font-bold tracking-[-0.03em] text-white">Basin</p>
          <p className="text-[11px] font-medium text-white/40">Banking for uneven paydays</p>
        </div>
      </div>
      <h1 className="text-[42px] font-bold leading-[1.02] tracking-[-0.045em] text-white">
        Money that
        <br />
        behaves like
        <br />
        <span className="bg-gradient-to-r from-h-teal via-h-mint to-h-green bg-clip-text text-transparent">
          a salary.
        </span>
      </h1>
      <p className="mt-5 max-w-[300px] text-[14.5px] leading-relaxed text-white/45">
        An illustrative neobank for freelancers. Every invoice lands in Basin, gets split by your
        rules on Sunday night, and pays you a steady wage — whatever the month did.
      </p>
      <ul className="mt-7 space-y-3.5">
        {[
          ["clock", "The Sunday Ritual", "One weekly sweep. Six jars. Ninety seconds."],
          ["wave", "Income smoothing", "Feast weeks fund famine weeks. You get paid the same."],
          ["shield", "Tax, pre-paid", "28% of every invoice moves to the Tax Pot before you see it."],
        ].map(([icon, title, body]) => (
          <li key={title} className="flex gap-3">
            <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[0.07] text-white/70">
              <Icon name={icon} className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-white/85">{title}</p>
              <p className="text-[12.5px] leading-snug text-white/35">{body}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-[11px] font-medium uppercase tracking-[0.16em] text-white/20">
        Concept · not a real bank
      </p>
    </aside>
  );
}
