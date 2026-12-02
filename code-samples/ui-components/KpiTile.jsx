// KPI tile: label, large value (tabular-nums), unit, comparison line, badge.
// Optional: trend (number array -> micro sparkline), ratio {value 0-1, label} (thin progress bar), live (pulsing dot).
// The tone only drives a thin top accent (none for neutral) and the sparkline colour; colours come from the shared
// TONE_TEXT map. Numbers are large; text values are one step smaller and wrap.
import { TONE_TEXT } from "../common/Ui";
import LiveDot from "./LiveDot.jsx";
import ProgressBar from "./ProgressBar.jsx";

const TONE_TO_PILL = { ok: "emerald", warn: "amber", error: "rose", info: "sky", neutral: "slate" };
const fmt = (n) => Number(n.toPrecision(4)).toString();

function Sparkline({ data, label }) {
  const pts = data.filter(Number.isFinite);
  if (pts.length < 2) return null;
  const min = Math.min(...pts);
  const span = Math.max(...pts) - min || 1;
  const W = 96;
  const H = 28;
  const xy = pts.map((v, i) => [((i / (pts.length - 1)) * W).toFixed(1), (H - 3 - ((v - min) / span) * (H - 6)).toFixed(1)]);
  const last = xy[xy.length - 1];
  const line = xy.map((p) => p.join(",")).join(" ");
  const aria = label ?? `Trend: ${pts.length} points, from ${fmt(pts[0])} to ${fmt(pts[pts.length - 1])}`;
  return (
    <svg role="img" aria-label={aria} viewBox={`0 0 ${W} ${H}`} className="h-7 w-24 shrink-0 overflow-visible">
      <polygon points={`0,${H} ${line} ${W},${H}`} fill="currentColor" opacity="0.1" />
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="2.5" fill="currentColor" />
    </svg>
  );
}

// Values like "12.5", "80%", "-3 °C" are numeric; words like "Vegetative" are text (smaller size, wraps).
const isNumeric = (v) => typeof v === "number" || /^[\s\d.,:+\-−%°/]+$/.test(String(v));

export default function KpiTile({ label, value, unit, hint, tone = "neutral", badge, compare, trend, trendLabel, ratio, live, mono = false }) {
  const empty = value === null || value === undefined;
  const sizeClass = empty || isNumeric(value) ? "text-3xl leading-none" : "text-xl leading-tight";
  const textClass = TONE_TEXT[TONE_TO_PILL[tone]] ?? TONE_TEXT.slate;
  return (
    <div title={hint} className="t-smooth relative h-full overflow-hidden rounded-card border border-border-subtle bg-surface-1 p-5 shadow-elev-1 hover:border-border-strong">
      {tone !== "neutral" && <span aria-hidden className={`absolute inset-x-0 top-0 h-0.5 bg-current opacity-70 ${textClass}`} data-tone={tone} />}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
        <span className="flex items-center gap-2 text-[13px] font-medium text-ink-400">
          {label}
          {live && <LiveDot status="live" />}
        </span>
        {badge && <span className="shrink-0 rounded-full bg-surface-3 px-2 py-0.5 text-[11px] font-medium text-ink-300">{badge}</span>}
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className={`min-w-0 break-words ${mono ? "font-mono" : "font-sans"} ${sizeClass} font-semibold tracking-tight tabular-nums text-ink-50`}>
          {empty ? "—" : value}
          {!empty && unit && <span className="ml-1.5 text-sm font-normal text-ink-400">{unit}</span>}
        </div>
        {Array.isArray(trend) && (
          <span className={textClass}>
            <Sparkline data={trend} label={trendLabel} />
          </span>
        )}
      </div>
      {ratio && <ProgressBar className="mt-4" value={ratio.value} label={ratio.label} />}
      {compare && (
        <div className="mt-3 text-xs leading-relaxed tabular-nums text-ink-400">
          {compare.label}: <span className="text-ink-200">{compare.value ?? "—"}</span>
        </div>
      )}
    </div>
  );
}
