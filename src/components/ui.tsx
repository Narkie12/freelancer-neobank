import { useEffect, useState, type ReactNode } from "react";
import { toneHex, type Tone } from "../data";
import { cn } from "../utils/cn";

/* --------------------------------- Icons ---------------------------------- */

const paths: Record<string, ReactNode> = {
  banknote: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2.6" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6 12h.01M18 12h.01" />
    </>
  ),
  jar: (
    <>
      <path d="M7.5 3.5h9v2.2c0 .7.3 1.2.8 1.8 1.2 1.4 1.9 3.2 1.9 5.2v6.1a2.7 2.7 0 0 1-2.7 2.7H7.5a2.7 2.7 0 0 1-2.7-2.7v-6.1c0-2 .7-3.8 1.9-5.2.5-.6.8-1.1.8-1.8V3.5Z" />
      <path d="M5.6 13.5h12.8" />
    </>
  ),
  wave: (
    <>
      <path d="M2.5 8.5c2-2.4 4-2.4 6 0s4 2.4 6 0 4-2.4 6 0" />
      <path d="M2.5 14c2-2.4 4-2.4 6 0s4 2.4 6 0 4-2.4 6 0" />
    </>
  ),
  chart: (
    <>
      <path d="M3 20h18" />
      <path d="M6 20v-6M11 20V6M16 20v-9M21 20V9" />
    </>
  ),
  list: (
    <>
      <path d="M8 6h13M8 12h13M8 18h13" />
      <circle cx="3.6" cy="6" r="1.1" />
      <circle cx="3.6" cy="12" r="1.1" />
      <circle cx="3.6" cy="18" r="1.1" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 2.5h12v19l-3-1.8-3 1.8-3-1.8-3 1.8v-19Z" />
      <path d="M9.5 8h5M9.5 12h5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.5 4.5 5.6v6c0 4.6 3.1 8.4 7.5 9.9 4.4-1.5 7.5-5.3 7.5-9.9v-6L12 2.5Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.2" y="4.6" width="17.6" height="16" rx="3" />
      <path d="M3.2 9.6h17.6M8 2.8v3.4M16 2.8v3.4" />
    </>
  ),
  flame: (
    <>
      <path d="M12 21c3.6 0 6-2.4 6-5.6 0-4.3-4.2-5.6-3.4-12.4-3 1-5.2 4-5.2 6.4 0 1.4.4 2.3.4 3 0 1-.8 1.6-1.6 1.6-1 0-1.7-.8-1.8-2.2C5.5 13 6 15.4 6 15.4 6 18.6 8.4 21 12 21Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.2V12l3.4 2" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 3.2 13.9 9l5.9 1.9-5.9 1.9L12 18.6l-1.9-5.8L4.2 10.9 10.1 9 12 3.2Z" />
      <path d="M18.6 3v3M20.1 4.5h-3" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.6" />
      <circle cx="12" cy="12" r="0.6" fill="currentColor" />
    </>
  ),
  chevron: <path d="m9 5 7 7-7 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  bell: (
    <>
      <path d="M6.2 9.6a5.8 5.8 0 0 1 11.6 0c0 4 1.6 5.4 1.6 5.4H4.6s1.6-1.4 1.6-5.4Z" />
      <path d="M10 18.6a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.6v2.6M12 18.8v2.6M4.4 12H1.8M22.2 12h-2.6M6.3 6.3 4.5 4.5M19.5 19.5l-1.8-1.8M17.7 6.3l1.8-1.8M4.5 19.5l1.8-1.8" />
    </>
  ),
  arrowUp: (
    <>
      <path d="M12 20V4.5" />
      <path d="m5.5 11 6.5-6.5L18.5 11" />
    </>
  ),
  arrowDown: (
    <>
      <path d="M12 4v15.5" />
      <path d="m5.5 13 6.5 6.5L18.5 13" />
    </>
  ),
  share: (
    <>
      <path d="M12 3.5v11" />
      <path d="m8 7 4-3.6L16 7" />
      <path d="M5 13.5v5.4a1.6 1.6 0 0 0 1.6 1.6h10.8A1.6 1.6 0 0 0 19 18.9v-5.4" />
    </>
  ),
};

export function Icon({
  name,
  className = "h-4 w-4",
  strokeWidth = 1.9,
}: {
  name: keyof typeof paths | string;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {paths[name] ?? paths.sparkle}
    </svg>
  );
}

/* ------------------------------ Metric icon ------------------------------- */

export function MetricIcon({
  glyph,
  tone,
  size = "md",
}: {
  glyph: string;
  tone: Tone;
  size?: "sm" | "md" | "lg";
}) {
  const box = size === "sm" ? "h-6 w-6 rounded-[7px]" : size === "lg" ? "h-9 w-9 rounded-[10px]" : "h-7 w-7 rounded-[8px]";
  const isEmoji = /\p{Extended_Pictographic}/u.test(glyph);
  return (
    <div
      className={cn("grid shrink-0 place-items-center", box)}
      style={{
        background: `linear-gradient(160deg, ${toneHex[tone]}f2, ${toneHex[tone]}c4)`,
        boxShadow: `0 1px 3px ${toneHex[tone]}44`,
      }}
    >
      {isEmoji ? (
        <span className={size === "sm" ? "text-[11px]" : "text-[13px]"}>{glyph}</span>
      ) : (
        <Icon name={glyph} className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={2} />
      )}
    </div>
  );
}

/* ---------------------------------- Card ---------------------------------- */

export function Card({
  children,
  className,
  onClick,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  delay?: number;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rise rounded-[18px] bg-white p-4 shadow-[0_1px_1.5px_rgba(0,0,0,0.06),0_6px_18px_-14px_rgba(0,0,0,0.18)]",
        onClick && "press cursor-pointer",
        className,
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function CardHead({
  icon,
  tone,
  title,
  onClick,
}: {
  icon: string;
  tone: Tone;
  title: string;
  onClick?: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex min-w-0 items-center gap-2">
        <MetricIcon glyph={icon} tone={tone} />
        <span className="truncate text-[13px] font-semibold tracking-tight text-sub">{title}</span>
      </div>
      {onClick && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className="-mr-1 grid h-6 w-6 shrink-0 place-items-center rounded-full text-sub2 transition hover:bg-black/5"
          aria-label={`Open ${title}`}
        >
          <Icon name="chevron" className="h-3.5 w-3.5" strokeWidth={2.6} />
        </button>
      )}
    </div>
  );
}

export function BigNumber({
  value,
  unit,
  size = "lg",
  className,
}: {
  value: string;
  unit?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const s =
    size === "lg" ? "text-[34px] leading-[1.05]" : size === "md" ? "text-[26px] leading-tight" : "text-[19px] leading-tight";
  return (
    <div className={cn("flex items-baseline gap-1.5 font-bold tracking-[-0.03em] text-ink tnum", s, className)}>
      <span>{value}</span>
      {unit && <span className="text-[15px] font-semibold text-sub">{unit}</span>}
    </div>
  );
}

export function SectionTitle({
  children,
  action,
  onAction,
  className,
}: {
  children: ReactNode;
  action?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-end justify-between px-1 pb-2 pt-1", className)}>
      <h2 className="text-[20px] font-bold tracking-[-0.02em] text-ink">{children}</h2>
      {action && (
        <button onClick={onAction} className="text-[13px] font-semibold text-h-blue">
          {action}
        </button>
      )}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-sub2">
      {children}
    </p>
  );
}

/* ------------------------------- Segmented -------------------------------- */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex rounded-[10px] bg-black/[0.055] p-[2px]", className)}>
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={cn(
            "flex-1 rounded-[8px] py-[5px] text-[12px] font-semibold tracking-tight transition-all duration-200",
            value === o ? "bg-white text-ink shadow-[0_1px_3px_rgba(0,0,0,0.12)]" : "text-sub",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/* --------------------------------- Stepper -------------------------------- */

export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 100,
  suffix = "%",
}: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  const set = (d: number) => onChange(Math.max(min, Math.min(max, Math.round((value + d) * 100) / 100)));
  return (
    <div className="flex items-center overflow-hidden rounded-[9px] bg-black/[0.055]">
      <button
        onClick={() => set(-step)}
        className="grid h-8 w-9 place-items-center text-ink transition active:bg-black/10"
        aria-label="decrease"
      >
        <Icon name="minus" className="h-3.5 w-3.5" strokeWidth={2.6} />
      </button>
      <div className="min-w-[52px] border-x border-black/10 px-2 py-1.5 text-center text-[13px] font-semibold text-ink tnum">
        {value}
        {suffix}
      </div>
      <button
        onClick={() => set(step)}
        className="grid h-8 w-9 place-items-center text-ink transition active:bg-black/10"
        aria-label="increase"
      >
        <Icon name="plus" className="h-3.5 w-3.5" strokeWidth={2.6} />
      </button>
    </div>
  );
}

/* ---------------------------------- Sheet --------------------------------- */

export function Sheet({
  open,
  onClose,
  title,
  children,
  tone,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  tone?: Tone;
}) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) setMounted(true);
    else {
      const t = setTimeout(() => setMounted(false), 220);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!mounted) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <div
        onClick={onClose}
        className={cn("absolute inset-0 bg-black/35 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
      />
      <div
        className={cn(
          "relative flex max-h-[92%] flex-col overflow-hidden rounded-t-[22px] bg-grouped transition-transform duration-300",
          open ? "sheet-up translate-y-0" : "translate-y-full",
        )}
      >
        <div className="relative shrink-0 bg-white/70 px-4 pb-2 pt-2.5 backdrop-blur-xl">
          <div className="mx-auto mb-2 h-1 w-9 rounded-full bg-black/15" />
          <div className="flex items-center justify-between">
            {title ? (
              <h3 className="text-[17px] font-bold tracking-[-0.02em] text-ink">{title}</h3>
            ) : (
              <span />
            )}
            <button
              onClick={onClose}
              className="grid h-7 w-7 place-items-center rounded-full bg-black/[0.07] text-sub transition active:scale-90"
              aria-label="Close"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          {tone && <div className="mt-2 h-[1px] w-full bg-sep" />}
        </div>
        <div className="no-scrollbar overflow-y-auto overscroll-contain px-3 pb-8 pt-3">{children}</div>
      </div>
    </div>
  );
}

/* --------------------------------- Pills ---------------------------------- */

export function Pill({
  children,
  active,
  onClick,
  tone = "blue",
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  tone?: Tone;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold tracking-tight transition-all duration-200",
        active ? "text-white" : "bg-white text-sub shadow-[0_1px_2px_rgba(0,0,0,0.05)]",
      )}
      style={active ? { background: toneHex[tone] } : undefined}
    >
      {children}
    </button>
  );
}

/* ------------------------------- Status bar ------------------------------- */

export function StatusBar({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={cn(
        "flex h-[52px] shrink-0 items-end justify-between px-7 pb-1.5 text-[13px] font-semibold tracking-tight",
        dark ? "text-white" : "text-ink",
      )}
    >
      <span className="tnum">9:41</span>
      <div className="flex items-center gap-1.5">
        <svg viewBox="0 0 18 12" className="h-3 w-4.5" fill="currentColor">
          <rect x="0" y="7.5" width="3" height="4.5" rx="1" />
          <rect x="4.6" y="5.2" width="3" height="6.8" rx="1" />
          <rect x="9.2" y="2.6" width="3" height="9.4" rx="1" />
          <rect x="13.8" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg viewBox="0 0 16 12" className="h-3 w-4" fill="currentColor">
          <path d="M8 10.8 5.6 8.3a3.5 3.5 0 0 1 4.8 0L8 10.8Zm0-5.1c-1.9 0-3.6.7-4.9 2L1.6 6.1A9 9 0 0 1 8 3.5c2.5 0 4.7 1 6.4 2.6l-1.5 1.6A6.9 6.9 0 0 0 8 5.7Z" />
        </svg>
        <div className="flex items-center gap-[2px]">
          <div className={cn("relative h-3 w-6 rounded-[3.5px] border", dark ? "border-white/50" : "border-black/30")}>
            <div className="absolute inset-[1.5px] w-[70%] rounded-[2px] bg-current" />
          </div>
          <div className={cn("h-1.5 w-[1.5px] rounded-r", dark ? "bg-white/50" : "bg-black/30")} />
        </div>
      </div>
    </div>
  );
}

export function HomeIndicator({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex h-[22px] shrink-0 items-center justify-center">
      <div className={cn("h-[5px] w-[134px] rounded-full", dark ? "bg-white/70" : "bg-black/25")} />
    </div>
  );
}
