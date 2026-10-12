import { toneHex, type Tone } from "../data";

/* -------------------------------- Sparkline -------------------------------- */

export function Sparkline({
  data,
  tone = "blue",
  height = 56,
  area = true,
  strokeWidth = 2.5,
  dots = false,
  animate = true,
}: {
  data: number[];
  tone?: Tone;
  height?: number;
  area?: boolean;
  strokeWidth?: number;
  dots?: boolean;
  animate?: boolean;
}) {
  const W = 300;
  const H = height;
  const pad = strokeWidth + 2;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1 || 1)) * W;
    const y = H - pad - ((v - min) / span) * (H - pad * 2);
    return [x, y] as const;
  });
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const fill = `${line} L${W},${H} L0,${H} Z`;
  const id = `spark-${tone}-${height}-${data.length}`;
  const hex = toneHex[tone];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" style={{ height: H }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hex} stopOpacity="0.28" />
          <stop offset="100%" stopColor={hex} stopOpacity="0" />
        </linearGradient>
      </defs>
      {area && <path d={fill} fill={`url(#${id})`} />}
      <path
        d={line}
        fill="none"
        stroke={hex}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className={animate ? "draw" : undefined}
        style={animate ? ({ ["--len" as string]: 900 } as React.CSSProperties) : undefined}
      />
      {dots &&
        pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={i === pts.length - 1 ? 4 : 2.4} fill={hex} />
        ))}
    </svg>
  );
}

/* ------------------------------- Bar chart -------------------------------- */

export function BarChart({
  data,
  labels,
  tone = "green",
  height = 108,
  average,
  selectedIndex,
  onSelect,
  dimTone = true,
}: {
  data: number[];
  labels?: string[];
  tone?: Tone;
  height?: number;
  average?: number;
  selectedIndex?: number | null;
  onSelect?: (i: number) => void;
  dimTone?: boolean;
}) {
  const max = Math.max(...data) * 1.12;
  const avg = average ?? data.reduce((s, v) => s + v, 0) / data.length;
  const avgY = height - (avg / max) * height;

  return (
    <div className="w-full">
      <div className="relative flex items-end gap-[3px]" style={{ height }}>
        {average !== undefined && (
          <div
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-black/25"
            style={{ bottom: avgY }}
          >
            <span className="absolute -top-4 right-0 text-[9px] font-medium tracking-wide text-black/35 tnum">
              avg
            </span>
          </div>
        )}
        {data.map((v, i) => {
          const active = selectedIndex === i;
          const faded = dimTone && selectedIndex != null && selectedIndex !== i;
          return (
            <button
              key={i}
              onClick={() => onSelect?.(i)}
              className="group relative flex-1 cursor-pointer"
              style={{ height: "100%" }}
              aria-label={labels ? `${labels[i]} ${v}` : String(v)}
            >
              <div
                className="grow w-full rounded-t-[4px] transition-all duration-300"
                style={{
                  height: `${Math.max((v / max) * 100, 1.5)}%`,
                  background: faded ? toneHex[tone] + "33" : toneHex[tone],
                  animationDelay: `${i * 42}ms`,
                  boxShadow: active ? `0 0 0 1.5px ${toneHex[tone]}55` : undefined,
                }}
              />
            </button>
          );
        })}
      </div>
      {labels && (
        <div className="mt-1.5 flex gap-[3px]">
          {labels.map((l, i) => (
            <span
              key={i}
              className={`flex-1 text-center text-[9px] tnum ${
                selectedIndex === i ? "font-semibold text-ink" : "text-sub2"
              }`}
            >
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------------------------- Rings ---------------------------------- */

export function Rings({
  segments,
  size = 128,
  thickness = 11,
  gap = 4,
}: {
  segments: { value: number; goal: number; tone: Tone }[];
  size?: number;
  thickness?: number;
  gap?: number;
}) {
  const cx = size / 2;
  const colors = segments.map((s) => toneHex[s.tone]);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      {segments.map((s, i) => {
        const r = cx - thickness / 2 - i * (thickness + gap);
        const c = 2 * Math.PI * r;
        const pct = Math.max(0, Math.min(s.value / (s.goal || 1), 1));
        return (
          <g key={i}>
            <circle
              cx={cx}
              cy={cx}
              r={r}
              fill="none"
              stroke={colors[i]}
              strokeOpacity="0.16"
              strokeWidth={thickness}
            />
            <circle
              cx={cx}
              cy={cx}
              r={r}
              fill="none"
              stroke={colors[i]}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - pct)}
              transform={`rotate(-90 ${cx} ${cx})`}
              style={{
                transition: "stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1)",
                filter: `drop-shadow(0 0 4px ${colors[i]}44)`,
              }}
            />
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------- Progress --------------------------------- */

export function Progress({
  value,
  tone = "blue",
  height = 6,
  track = "rgba(0,0,0,0.07)",
  delay = 0,
}: {
  value: number;
  tone?: Tone;
  height?: number;
  track?: string;
  delay?: number;
}) {
  return (
    <div
      className="w-full overflow-hidden rounded-full"
      style={{ height, background: track }}
    >
      <div
        className="h-full rounded-full"
        style={{
          width: `${Math.max(0, Math.min(value * 100, 100))}%`,
          background: toneHex[tone],
          transition: `width 800ms cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        }}
      />
    </div>
  );
}

/* -------------------------------- Heatmap --------------------------------- */

export function Heatmap({ weeks }: { weeks: number[][] }) {
  const max = Math.max(...weeks.flat());
  return (
    <div className="flex gap-[3px]">
      {weeks.map((week, wi) => (
        <div key={wi} className="flex flex-1 flex-col gap-[3px]">
          {week.map((d, di) => {
            const t = d / max;
            return (
              <div
                key={di}
                title={d ? `$${d.toLocaleString()}` : "no income"}
                className="aspect-square w-full rounded-[3px]"
                style={{
                  background: d
                    ? `rgba(52,199,89,${0.18 + t * 0.82})`
                    : "rgba(0,0,0,0.055)",
                  animation: `popIn 500ms cubic-bezier(0.22,1,0.36,1) both`,
                  animationDelay: `${wi * 26 + di * 5}ms`,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------ Stacked bar ------------------------------- */

export function StackedSplit({
  parts,
  height = 14,
}: {
  parts: { amount: number; tone: Tone }[];
  height?: number;
}) {
  const total = parts.reduce((s, p) => s + p.amount, 0) || 1;
  return (
    <div className="flex w-full overflow-hidden rounded-full" style={{ height }}>
      {parts.map((p, i) => (
        <div
          key={i}
          style={{
            width: `${(p.amount / total) * 100}%`,
            background: toneHex[p.tone],
            transition: "width 500ms cubic-bezier(0.22,1,0.36,1)",
          }}
        />
      ))}
    </div>
  );
}

/* --------------------------- Big area line chart -------------------------- */

export function AreaLine({
  data,
  tone = "blue",
  height = 150,
  labels,
  flat = false,
}: {
  data: number[];
  tone?: Tone;
  height?: number;
  labels?: string[];
  flat?: boolean;
}) {
  const W = 320;
  const pad = 10;
  const min = Math.min(...data) * 0.9;
  const max = Math.max(...data) * 1.05;
  const span = max - min || 1;
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1 || 1)) * (W - pad * 2);
    const y = height - pad - ((v - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const hex = toneHex[tone];
  const id = `area-${tone}-${height}`;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${height}`} className="w-full" style={{ height }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={hex} stopOpacity="0.26" />
            <stop offset="100%" stopColor={hex} stopOpacity="0" />
          </linearGradient>
        </defs>
        {!flat && <path d={`${line} L${pts[pts.length - 1][0]},${height} L${pts[0][0]},${height} Z`} fill={`url(#${id})`} />}
        <path
          d={line}
          fill="none"
          stroke={hex}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="draw"
          style={{ ["--len" as string]: 1200 } as React.CSSProperties}
        />
        {pts.map((p, i) => (
          <circle
            key={i}
            cx={p[0]}
            cy={p[1]}
            r={i === pts.length - 1 ? 4.5 : 2.6}
            fill="#fff"
            stroke={hex}
            strokeWidth={i === pts.length - 1 ? 3 : 2}
          />
        ))}
      </svg>
      {labels && (
        <div className="mt-1 flex justify-between px-1">
          {labels.map((l, i) => (
            <span key={i} className="text-[10px] text-sub2 tnum">
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
