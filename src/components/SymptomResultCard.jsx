import { Stethoscope, Pill, Sparkles, Download, Users, HelpCircle } from "lucide-react";
import ConfidenceBar, { confidenceColor } from "./ConfidenceBar.jsx";
import SeverityBadge from "./SeverityBadge.jsx";
import SourceBadge from "./SourceBadge.jsx";
import MedicalDisclaimer from "./MedicalDisclaimer.jsx";
import { downloadSymptomReceipt } from "../utils/pdfReceipt.js";

const ringColor = {
  high: "border-high text-high",
  medium: "border-medium text-medium",
  low: "border-low text-low",
};

function genderBadgeClass(g) {
  const v = (g || "").toLowerCase();
  if (v === "female") return "bg-pink-50 border-pink-200 text-pink-800";
  if (v === "male") return "bg-sky-50 border-sky-200 text-sky-800";
  return "bg-slate-50 border-slate-200 text-slate-700";
}

export default function SymptomResultCard({ result, contextLine, symptoms = [], patientName }) {
  const causes = result.possible_causes?.length
    ? result.possible_causes
    : [{ condition: result.condition, confidence: result.confidence, why: "" }];
  const top = causes[0];
  const rest = causes.slice(1);
  const tone = confidenceColor(top.confidence);
  const gender = result.gender;
  const genderNotes = result.gender_notes;

  return (
    <div className="card-surface p-4 mt-5 mb-4 animate-fade-slide-up space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SourceBadge source={result.source} />
        {result.severity && <SeverityBadge level={result.severity} />}
        {result.duration && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-panel2 border border-border text-muted">
            Duration: {result.duration}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-muted uppercase tracking-wide flex items-center gap-1">
            <Sparkles size={11} className="text-accent" /> Possible primary condition
          </p>
          <h4 className="text-lg font-bold mt-1 text-ink">{top.condition}</h4>
          {top.why && <p className="text-xs text-muted mt-0.5 leading-relaxed">{top.why}</p>}
        </div>
        <div
          className={`relative w-14 h-14 flex flex-col items-center justify-center rounded-full border-4 shrink-0 animate-pop-in ${ringColor[tone]}`}
          title={result.confidence_note || "Match indicator"}
        >
          <span className="text-xs font-extrabold">{Math.round(top.confidence)}%</span>
          <span className="text-[8px] uppercase font-semibold opacity-75">match</span>
        </div>
      </div>

      {result.confidence_note && (
        <p className="text-[10px] text-muted -mt-2">{result.confidence_note}</p>
      )}

      {contextLine && <p className="text-[11px] text-muted">{contextLine}</p>}

      {gender && gender !== "unknown" && (
        <div
          className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${genderBadgeClass(
            gender
          )}`}
        >
          <Users size={12} />
          Contextualized for: {gender}
        </div>
      )}

      {rest.length > 0 && (
        <div className="pt-3 border-t border-border space-y-2.5">
          <p className="text-xs font-semibold text-muted">Other possible causes</p>
          {rest.map((c, i) => (
            <div key={i}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-ink">{c.condition}</span>
              </div>
              <ConfidenceBar value={c.confidence} />
              {c.why && <p className="text-[11px] text-muted mt-0.5">{c.why}</p>}
            </div>
          ))}
        </div>
      )}

      {result.follow_up_questions?.length > 0 && (
        <div className="pt-3 border-t border-border">
          <p className="text-xs font-semibold mb-1.5 flex items-center gap-1.5 text-ink">
            <HelpCircle size={13} className="text-primary" /> Helpful questions for your doctor visit
          </p>
          <ul className="text-xs text-muted space-y-1">
            {result.follow_up_questions.map((q, i) => (
              <li key={i}>• {q}</li>
            ))}
          </ul>
        </div>
      )}

      {genderNotes ? (
        <div
          className={`rounded-xl p-3 border ${
            (gender || "").toLowerCase() === "female"
              ? "bg-pink-50/80 border-pink-100"
              : (gender || "").toLowerCase() === "male"
                ? "bg-sky-50/80 border-sky-100"
                : "bg-panel2 border-border"
          }`}
        >
          <p className="text-xs font-bold mb-1 flex items-center gap-1.5 text-ink">
            <Users size={13} className="text-accent2" />
            {(gender || "").toLowerCase() === "male"
              ? "Male-specific notes"
              : (gender || "").toLowerCase() === "female"
                ? "Female-specific notes"
                : "Gender notes"}
          </p>
          <p className="text-xs text-ink leading-relaxed">{genderNotes}</p>
        </div>
      ) : null}

      {result.recommendations?.length > 0 && (
        <div className="pt-3 border-t border-border">
          <p className="text-sm font-semibold mb-2 flex items-center gap-1.5 text-ink">
            <Stethoscope size={14} className="text-accent2" /> Recommended next steps
          </p>
          <ul className="text-xs text-muted space-y-1.5">
            {result.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1 h-1 rounded-full bg-accent2 mt-1.5 shrink-0" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.treatment?.length > 0 && (
        <div className="pt-3 border-t border-border">
          <p className="text-sm font-semibold mb-2 flex items-center gap-1.5 text-ink">
            <Pill size={14} className="text-secondary" /> General self-care guidance
          </p>
          <ul className="text-xs text-muted space-y-1.5">
            {result.treatment.map((t, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1 h-1 rounded-full bg-secondary mt-1.5 shrink-0" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}

      <MedicalDisclaimer text={result.disclaimer} emergency={result.emergency_warning} />

      <button
        type="button"
        onClick={() => downloadSymptomReceipt({ result, symptoms, contextLine, patientName })}
        className="w-full flex items-center justify-center gap-2 bg-panel2 hover:bg-border/60 text-ink text-xs font-semibold py-2.5 rounded-xl transition-colors"
      >
        <Download size={14} className="text-primary" />
        Download PDF Summary
      </button>
    </div>
  );
}
