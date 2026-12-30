const STYLES = {
  low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  mild: "bg-emerald-50 text-emerald-700 border-emerald-200",
  normal: "bg-emerald-50 text-emerald-700 border-emerald-200",
  moderate: "bg-amber-50 text-amber-800 border-amber-200",
  attention: "bg-amber-50 text-amber-800 border-amber-200",
  high: "bg-rose-50 text-rose-700 border-rose-200",
  severe: "bg-rose-50 text-rose-700 border-rose-200",
  critical: "bg-red-100 text-red-800 border-red-300",
  emergency: "bg-red-100 text-red-800 border-red-300",
};

export default function SeverityBadge({ level, className = "" }) {
  if (!level) return null;
  const key = String(level).trim().toLowerCase();
  const style = STYLES[key] || "bg-panel2 text-muted border-border";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize ${style} ${className}`}
    >
      {level}
    </span>
  );
}
