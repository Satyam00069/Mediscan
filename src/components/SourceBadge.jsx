import { Cpu, Sparkles, Eye, FileSearch, Database, WifiOff } from "lucide-react";

const MAP = {
  claude_ai: { label: "Claude AI", icon: Sparkles, cls: "bg-violet-50 text-violet-700 border-violet-200" },
  ollama_ai: { label: "Local AI (Ollama)", icon: Sparkles, cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  ml_offline: { label: "ML Model + Offline Guide", icon: Cpu, cls: "bg-teal-50 text-teal-700 border-teal-200" },
  ml_model: { label: "ML Model", icon: Cpu, cls: "bg-teal-50 text-teal-700 border-teal-200" },
  gender_ml: { label: "Gender-Aware ML", icon: Cpu, cls: "bg-sky-50 text-sky-700 border-sky-200" },
  opencv_injury_ml: { label: "OpenCV + Injury ML", icon: Eye, cls: "bg-cyan-50 text-cyan-800 border-cyan-200" },
  opencv_claude_vision: { label: "OpenCV + Vision AI", icon: Eye, cls: "bg-violet-50 text-violet-700 border-violet-200" },
  opencv_quality_gate: { label: "OpenCV Quality Gate", icon: Eye, cls: "bg-amber-50 text-amber-800 border-amber-200" },
  ocr_ml: { label: "OpenCV OCR + ML", icon: FileSearch, cls: "bg-sky-50 text-sky-700 border-sky-200" },
  report_ml: { label: "PDF Extract + ML", icon: FileSearch, cls: "bg-teal-50 text-teal-700 border-teal-200" },
  ocr_ml_claude_ai: { label: "OpenCV OCR + ML + AI", icon: Sparkles, cls: "bg-violet-50 text-violet-700 border-violet-200" },
  report_ml_claude_ai: { label: "PDF Extract + ML + AI", icon: Sparkles, cls: "bg-violet-50 text-violet-700 border-violet-200" },
  cache: { label: "Cached Entry", icon: Database, cls: "bg-slate-100 text-slate-700 border-slate-200" },
  offline_fallback: { label: "Offline Knowledge Base", icon: WifiOff, cls: "bg-sky-50 text-sky-800 border-sky-200" },
};

export default function SourceBadge({ source, className = "" }) {
  if (!source) return null;
  const info = MAP[source] || { label: source.replace(/_/g, " "), icon: Cpu, cls: "bg-panel2 text-muted border-border" };
  const Icon = info.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${info.cls} ${className}`}
    >
      <Icon size={11} />
      {info.label}
    </span>
  );
}
