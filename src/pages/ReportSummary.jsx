import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  FileText,
  Eye,
  ChevronDown,
  ChevronUp,
  Cpu,
  AlertTriangle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import TopBar from "../components/TopBar.jsx";
import SeverityBadge from "../components/SeverityBadge.jsx";
import SourceBadge from "../components/SourceBadge.jsx";
import ConfidenceBar from "../components/ConfidenceBar.jsx";
import MedicalDisclaimer from "../components/MedicalDisclaimer.jsx";

export default function ReportSummary() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [showRawText, setShowRawText] = useState(false);

  if (!state?.result) {
    return (
      <div>
        <TopBar showBack title="Report Summary" />
        <div className="px-5 md:px-8 lg:px-10 py-8">
          <p className="text-muted text-sm">No report analyzed yet.</p>
          <button
            type="button"
            onClick={() => navigate("/reports")}
            className="btn-primary text-xs mt-3"
          >
            Go scan a report
          </button>
        </div>
      </div>
    );
  }

  const { result, filename } = state;
  const metrics = result.metrics || [];
  const numericChartData = metrics
    .filter((m) => typeof m.numeric_value === "number")
    .slice(0, 10)
    .map((m) => ({
      name: m.name,
      value: m.numeric_value,
      refHigh: m.ref_high ?? undefined,
    }));

  return (
    <div className="page-enter">
      <TopBar showBack title="Report Summary" />
      <div className="px-5 md:px-8 lg:px-10 pb-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-ink">Report Analysis Dashboard</h2>
            <p className="text-muted text-xs mt-0.5">
              File: <strong className="text-ink">{result.filename || filename}</strong>
              {result.report_date ? ` · Report Date: ${result.report_date}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SourceBadge source={result.source} />
            {result.overall_status && <SeverityBadge level={result.overall_status} />}
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-panel2 border border-border text-ink">
              Extraction: {result.extraction_status} ({result.extraction_method || "auto"})
            </span>
          </div>
        </div>

        {result.error_hint && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-start gap-2 text-xs text-amber-900">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{result.error_hint}</span>
          </div>
        )}

        {/* 1. Extracted Lab Measurements (distinct from AI/ML explanations) */}
        <section className="card-surface p-4 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <FileText size={15} className="text-primary" />
              Extracted Laboratory Measurements
            </h3>
            <span className="text-[10px] text-muted">
              Directly parsed values & common adult reference ranges (not invented)
            </span>
          </div>

          {metrics.length === 0 ? (
            <p className="text-xs text-muted">
              No structured numeric laboratory test values were extracted from this document.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-muted border-b border-border">
                    <th className="py-2 pr-3">Test Name</th>
                    <th className="py-2 pr-3">Measured Value</th>
                    <th className="py-2 pr-3">Reference Range</th>
                    <th className="py-2">Indicator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {metrics.map((m, i) => (
                    <tr key={i}>
                      <td className="py-2 pr-3 font-semibold text-ink">{m.name}</td>
                      <td className="py-2 pr-3 font-bold text-ink">{m.value}</td>
                      <td className="py-2 pr-3 text-muted">{m.reference_range || "Not specified"}</td>
                      <td className="py-2">
                        <SeverityBadge level={m.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Numeric Chart + ML Pattern */}
        {(numericChartData.length > 0 || result.pattern_probabilities?.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {numericChartData.length > 0 && (
              <section className="card-surface p-4">
                <p className="text-xs font-bold text-ink mb-2">
                  Extracted Numeric Values (Raw Units)
                </p>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={numericChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2EEF9" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="value" name="Measured" fill="#0F4C81" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            )}

            {result.pattern_probabilities?.length > 0 && (
              <section className="card-surface p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-ink flex items-center gap-1.5">
                    <Cpu size={14} className="text-secondary" />
                    ML Report Pattern Estimates
                  </p>
                  <span className="text-[10px] text-muted">Pattern: {result.pattern}</span>
                </div>
                {result.pattern_probabilities.map((p, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="font-medium text-ink">{p.pattern}</span>
                    </div>
                    <ConfidenceBar value={p.confidence} />
                  </div>
                ))}
              </section>
            )}
          </div>
        )}

        {/* 2. AI / System Findings & Recommendations */}
        <section className="card-surface p-4 space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="text-secondary mt-0.5 shrink-0" size={18} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-ink">Interpretation Summary</p>
              <p className="text-xs text-muted mt-1 leading-relaxed">{result.findings}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-border">
            <p className="text-xs font-bold text-ink mb-1.5">Extraction / Model Confidence</p>
            <ConfidenceBar value={result.confidence || 0} size="md" />
          </div>

          {result.recommendations?.length > 0 && (
            <div className="pt-2 border-t border-border">
              <p className="text-xs font-bold text-ink mb-1.5">Recommended Next Steps</p>
              <ul className="text-xs text-muted space-y-1 list-disc list-inside">
                {result.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* 3. OpenCV Preprocessing details (if image / scanned PDF) */}
        {result.cv_preprocessing && (
          <section className="card-surface p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="text-xs font-bold text-ink flex items-center gap-1.5">
                <Eye size={14} className="text-primary" />
                OpenCV Document Preprocessing
              </p>
              <div className="flex flex-wrap gap-1">
                {(result.cv_preprocessing.steps_applied || []).map((s) => (
                  <span
                    key={s}
                    className="text-[10px] font-mono bg-panel2 border border-border px-2 py-0.5 rounded-md text-muted"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            {(result.cv_preprocessing.original_preview || result.cv_preprocessing.processed_preview) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.cv_preprocessing.original_preview && (
                  <div className="rounded-xl border border-border p-2 bg-panel2/40">
                    <p className="text-[11px] font-semibold text-muted mb-1">Original Scan</p>
                    <img
                      src={result.cv_preprocessing.original_preview}
                      alt="Original report"
                      className="w-full max-h-56 object-contain rounded-lg bg-white"
                    />
                  </div>
                )}
                {result.cv_preprocessing.processed_preview && (
                  <div className="rounded-xl border border-border p-2 bg-panel2/40">
                    <p className="text-[11px] font-semibold text-muted mb-1">
                      OpenCV OCR-Cleaned (Deskew {result.cv_preprocessing.deskew_angle ?? 0}°)
                    </p>
                    <img
                      src={result.cv_preprocessing.processed_preview}
                      alt="OpenCV preprocessed report"
                      className="w-full max-h-56 object-contain rounded-lg bg-white"
                    />
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* 4. Raw Extracted Text */}
        {result.extracted_text && (
          <section className="card-surface p-4">
            <button
              type="button"
              onClick={() => setShowRawText((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-bold text-ink"
            >
              <span>Extracted Document Text</span>
              {showRawText ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {showRawText && (
              <pre className="mt-3 p-3 rounded-xl bg-panel2/60 border border-border text-[11px] text-ink whitespace-pre-wrap max-h-64 overflow-y-auto font-mono">
                {result.extracted_text}
              </pre>
            )}
          </section>
        )}

        <MedicalDisclaimer text={result.disclaimer} />
      </div>
    </div>
  );
}
