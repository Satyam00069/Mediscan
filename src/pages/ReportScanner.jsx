import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UploadCloud,
  FileText,
  GitCompareArrows,
  AlertTriangle,
  LogIn,
  ArrowRight,
} from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import SeverityBadge from "../components/SeverityBadge.jsx";
import MedicalDisclaimer from "../components/MedicalDisclaimer.jsx";
import { scanReport, getHistory, compareReports } from "../api/client.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function ReportScanner({ onOpenAuth }) {
  const { language, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [recentReports, setRecentReports] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState(null);

  // Comparison state
  const [leftId, setLeftId] = useState("");
  const [rightId, setRightId] = useState("");
  const [comparing, setComparing] = useState(false);
  const [comparison, setComparison] = useState(null);
  const [compareError, setCompareError] = useState(null);

  const inputRef = useRef();
  const navigate = useNavigate();

  const loadReports = () => {
    if (!isAuthenticated) {
      setRecentReports([]);
      return;
    }
    getHistory({ analysis_type: "report" })
      .then((list) => {
        setRecentReports(list);
        if (list.length >= 2) {
          setLeftId((prev) => prev || String(list[1].id));
          setRightId((prev) => prev || String(list[0].id));
        }
      })
      .catch(() => setRecentReports([]));
  };

  useEffect(() => {
    loadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleFile = async (file) => {
    if (!file) return;
    setError(null);
    if (file.size === 0) {
      setError("Selected file is empty.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Report file must be under 10 MB.");
      return;
    }
    setUploading(true);
    try {
      const result = await scanReport(file, language);
      navigate("/reports/result", { state: { result, filename: file.name } });
    } catch (e) {
      setError(
        e.response?.data?.detail || "Could not analyze this report. Try a digital PDF or clearer photo."
      );
    } finally {
      setUploading(false);
    }
  };

  const runCompare = async () => {
    setCompareError(null);
    setComparison(null);
    if (!leftId || !rightId || leftId === rightId) {
      setCompareError("Select two different report scans to compare.");
      return;
    }
    setComparing(true);
    try {
      const data = await compareReports(Number(leftId), Number(rightId));
      setComparison(data);
    } catch (e) {
      setCompareError(e.response?.data?.detail || "Could not compare selected reports.");
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="page-enter">
      <TopBar showBack title={t("reports")} />
      <div className="px-5 md:px-8 lg:px-10 pb-8 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-ink">{t("medicalReports")}</h2>
          <p className="text-muted text-xs sm:text-sm mt-1">
            Upload a digital or scanned lab report (PDF, JPG, PNG, WEBP, TXT). OpenCV preprocesses
            scanned images before OCR & ML interpretation.
          </p>
        </div>

        <div
          onClick={() => !uploading && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer?.files?.[0];
            if (file) handleFile(file);
          }}
          className={`border-2 border-dashed rounded-2xl flex flex-col items-center justify-center py-12 px-4 cursor-pointer transition ${
            dragging ? "border-primary bg-sky-50" : "border-accent2/40 bg-panel"
          }`}
        >
          <div className="bg-panel2 p-4 rounded-2xl mb-3">
            <UploadCloud size={28} className="text-primary" />
          </div>
          <p className="text-sm font-semibold text-ink">
            {uploading ? "Preprocessing & analyzing report…" : "Drag & drop your medical report here"}
          </p>
          <p className="text-muted text-xs my-2">Supports PDF, JPG, JPEG, PNG, WEBP, TXT · max 10 MB</p>
          <button type="button" disabled={uploading} className="btn-primary text-xs px-5 py-2 mt-1">
            {uploading ? "Scanning…" : "Browse File"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,.txt"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Recent Scans & Comparison */}
        {!isAuthenticated ? (
          <div className="card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-ink">Save & Compare Lab Reports</p>
              <p className="text-xs text-muted mt-0.5">
                Sign in to save scanned lab reports privately and compare compatible test values
                over time.
              </p>
            </div>
            <button type="button" onClick={onOpenAuth} className="btn-primary text-xs shrink-0">
              <LogIn size={14} /> Sign In
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="card-surface p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-ink">Recent Report Scans</h3>
                <button
                  type="button"
                  onClick={() => navigate("/history")}
                  className="text-primary text-xs font-semibold hover:underline"
                >
                  View all
                </button>
              </div>
              {recentReports.length === 0 ? (
                <p className="text-xs text-muted">No saved report scans yet.</p>
              ) : (
                <div className="space-y-2">
                  {recentReports.slice(0, 5).map((r) => (
                    <button
                      type="button"
                      key={r.id}
                      onClick={() => navigate(`/history?open=${r.id}`)}
                      className="w-full text-left flex items-center justify-between gap-3 bg-panel2/60 hover:bg-panel2 border border-border rounded-xl p-3 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="bg-white border border-border text-violet-700 p-2 rounded-lg shrink-0">
                          <FileText size={16} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink truncate">{r.title}</p>
                          <p className="text-muted text-[11px]">
                            {r.result_label} · {new Date(r.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {r.severity && <SeverityBadge level={r.severity} />}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Compatible Report Comparison */}
            <section className="card-surface p-4 space-y-3">
              <div className="flex items-center gap-2">
                <GitCompareArrows size={16} className="text-primary" />
                <h3 className="font-bold text-sm text-ink">Compare Compatible Lab Reports</h3>
              </div>
              <p className="text-[11px] text-muted leading-relaxed">
                Compares two saved scans only where test names and measurement units match.
              </p>

              {recentReports.length < 2 ? (
                <p className="text-xs text-muted">
                  Scan at least 2 reports while signed in to unlock side-by-side trend comparison.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-muted">Baseline Report</label>
                      <select
                        value={leftId}
                        onChange={(e) => setLeftId(e.target.value)}
                        className="input-field mt-1 text-xs"
                      >
                        {recentReports.map((r) => (
                          <option key={r.id} value={r.id}>
                            #{r.id} {r.title} ({new Date(r.created_at).toLocaleDateString()})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-muted">Follow-up Report</label>
                      <select
                        value={rightId}
                        onChange={(e) => setRightId(e.target.value)}
                        className="input-field mt-1 text-xs"
                      >
                        {recentReports.map((r) => (
                          <option key={r.id} value={r.id}>
                            #{r.id} {r.title} ({new Date(r.created_at).toLocaleDateString()})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={comparing}
                    onClick={runCompare}
                    className="btn-primary text-xs px-4 py-2"
                  >
                    {comparing ? "Comparing…" : "Compare Reports"}
                    <ArrowRight size={13} />
                  </button>

                  {compareError && <p className="text-xs text-red-600">{compareError}</p>}

                  {comparison && (
                    <div className="mt-2 space-y-2 border-t border-border pt-3">
                      {comparison.comparable_metrics.length === 0 ? (
                        <p className="text-xs text-muted">
                          No compatible tests with matching names and units were found between these
                          two reports.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="text-left text-muted border-b border-border">
                                <th className="py-1.5 pr-2">Test</th>
                                <th className="py-1.5 pr-2">Baseline</th>
                                <th className="py-1.5 pr-2">Follow-up</th>
                                <th className="py-1.5">Delta</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {comparison.comparable_metrics.map((m) => (
                                <tr key={m.name}>
                                  <td className="py-1.5 pr-2 font-semibold text-ink">{m.name}</td>
                                  <td className="py-1.5 pr-2">
                                    {m.left_value} {m.unit}
                                  </td>
                                  <td className="py-1.5 pr-2">
                                    {m.right_value} {m.unit}
                                  </td>
                                  <td className="py-1.5 font-bold">
                                    {m.delta > 0 ? `+${m.delta}` : m.delta} ({m.trend})
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                      {comparison.skipped_incompatible?.length > 0 && (
                        <p className="text-[10px] text-amber-700">
                          Skipped incompatible:{" "}
                          {comparison.skipped_incompatible
                            .map((s) => `${s.name} (${s.reason})`)
                            .join(", ")}
                        </p>
                      )}
                      <p className="text-[10px] text-muted italic">{comparison.disclaimer}</p>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}

        <MedicalDisclaimer />
      </div>
    </div>
  );
}
