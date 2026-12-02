// Status badge: tone + icon + text. The text always has high contrast; the tone only colours the icon, never the text
// (colour is never the only carrier of meaning).
// kind="assumption": ASSUMPTION / unverified (verified:false) badge. Shown wherever a value is not backed by a source.
import { AlertTriangle, CheckCircle2, Circle, FlaskConical, Info, XCircle } from "lucide-react";

const TONES = {
  ok: { icon: CheckCircle2, color: "text-emerald-400" },
  warn: { icon: AlertTriangle, color: "text-amber-400" },
  error: { icon: XCircle, color: "text-rose-400" },
  info: { icon: Info, color: "text-sky-400" },
  neutral: { icon: Circle, color: "text-ink-400" },
};

export default function StatusBadge({ tone = "neutral", kind, icon, children, title }) {
  const assumption = kind === "assumption";
  const t = TONES[assumption ? "warn" : tone] ?? TONES.neutral;
  const Icon = icon ?? (assumption ? FlaskConical : t.icon);
  return (
    <span
      title={title}
      data-kind={kind}
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border bg-surface-1 py-0.5 pl-1.5 pr-2.5 text-xs font-medium text-ink-100 ${
        assumption ? "border-dashed border-border-strong" : "border-border-subtle"
      }`}
    >
      <Icon className={`h-3.5 w-3.5 ${t.color}`} aria-hidden />
      {children ?? (assumption ? "ASSUMPTION" : null)}
    </span>
  );
}
