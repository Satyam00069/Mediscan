import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Stethoscope,
  FileText,
  Activity,
  Trash2,
  ArrowUpDown,
  LogIn,
  X,
  ShieldCheck,
} from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import SeverityBadge from "../components/SeverityBadge.jsx";
import SourceBadge from "../components/SourceBadge.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import MedicalDisclaimer from "../components/MedicalDisclaimer.jsx";
import {
  getHistory,
  getHistoryItem,
  deleteHistoryEntry,
  clearHistory,
} from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { formatHistoryDateLabel, formatHistoryTime } from "../utils/datetime.js";

const ICONS = { symptom: Stethoscope, report: FileText, injury: Activity };

function groupByDate(items) {
  const groups = {};
  items.forEach((item) => {
    const label = formatHistoryDateLabel(item.created_at) || "Recent";
    groups[label] = groups[label] || [];
    groups[label].push(item);
  });
  return groups;
}

export default function History({ onOpenAuth }) {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [confirmState, setConfirmState] = useState({ open: false, mode: null, id: null });
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    setLoading(true);
    const params = { sort: sortOrder };
    if (typeFilter !== "all") params.analysis_type = typeFilter;
    getHistory(params)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, typeFilter, sortOrder]);

  useEffect(() => {
    const openId = searchParams.get("open");
    if (openId && isAuthenticated) {
      getHistoryItem(Number(openId))
        .then(setSelectedDetail)
        .catch(() => {});
    }
  }, [searchParams, isAuthenticated]);

  const openEntry = async (id) => {
    try {
      const detail = await getHistoryItem(id);
      setSelectedDetail(detail);
    } catch {
      /* ignore */
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      if (confirmState.mode === "clear") {
        await clearHistory();
      } else if (confirmState.mode === "single" && confirmState.id) {
        await deleteHistoryEntry(confirmState.id);
        if (selectedDetail?.id === confirmState.id) setSelectedDetail(null);
      }
      setConfirmState({ open: false, mode: null, id: null });
      load();
    } finally {
      setDeleting(false);
    }
  };

  const grouped = groupByDate(items);

  return (
    <div className="page-enter">
      <TopBar showBack title={t("medicalHistory")} />
      <div className="px-5 md:px-8 lg:px-10 pb-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-ink">{t("medicalHistory")}</h2>
            <p className="text-muted text-xs sm:text-sm mt-0.5">
              Private history of your symptom checks, report scans, and injury analyses.
            </p>
          </div>
          {isAuthenticated && items.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmState({ open: true, mode: "clear", id: null })}
              className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3.5 py-1.5 rounded-full hover:bg-rose-100 transition"
            >
              {t("clearAllHistory")}
            </button>
          )}
        </div>

        {!isAuthenticated ? (
          <div className="card-surface p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-primary flex items-center justify-center mx-auto">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-base font-bold text-ink">Sign in to view your medical history</h3>
            <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
              Your medical assessments and uploaded report summaries are isolated per user account so
              no one else can view or delete your records.
            </p>
            <button type="button" onClick={onOpenAuth} className="btn-primary text-xs">
              <LogIn size={14} /> Sign In / Register
            </button>
          </div>
        ) : (
          <>
            {/* Filters & Sort */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: "all", label: "All" },
                  { id: "symptom", label: "Symptoms" },
                  { id: "report", label: "Reports" },
                  { id: "injury", label: "Injuries" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTypeFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                      typeFilter === f.id
                        ? "bg-primary text-white border-primary"
                        : "bg-panel border-border text-muted hover:text-ink"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSortOrder((s) => (s === "desc" ? "asc" : "desc"))}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-panel border border-border text-ink hover:bg-panel2"
              >
                <ArrowUpDown size={13} />
                {sortOrder === "desc" ? "Newest first" : "Oldest first"}
              </button>
            </div>

            {loading && <p className="text-xs text-muted">Loading records…</p>}

            {!loading && items.length === 0 && (
              <div className="card-surface border-dashed p-8 text-center">
                <p className="text-sm font-semibold text-ink">No saved history yet</p>
                <p className="text-xs text-muted mt-1">
                  Run a symptom check, ML prediction, injury analysis, or report scan while signed in.
                </p>
              </div>
            )}

            {Object.entries(grouped).map(([label, entries]) => (
              <div key={label} className="space-y-2">
                <p className="text-xs font-bold text-muted">{label}</p>
                <div className="space-y-2">
                  {entries.map((item) => {
                    const Icon = ICONS[item.analysis_type] || FileText;
                    return (
                      <div
                        key={item.id}
                        className="card-surface p-3.5 flex items-center justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => openEntry(item.id)}
                          className="flex items-center gap-3 min-w-0 flex-1 text-left"
                        >
                          <div className="bg-panel2 p-2.5 rounded-xl text-primary shrink-0">
                            <Icon size={18} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-ink truncate">{item.title}</p>
                            {item.input_summary && (
                              <p className="text-[11px] text-muted truncate">{item.input_summary}</p>
                            )}
                            <p className="text-secondary font-semibold text-xs mt-0.5">
                              {item.result_label}
                              {item.confidence ? ` (${Math.round(item.confidence)}%)` : ""}
                            </p>
                          </div>
                        </button>

                        <div className="flex items-center gap-2 shrink-0">
                          {item.severity && <SeverityBadge level={item.severity} />}
                          <span className="text-[10px] text-muted hidden sm:inline">
                            {formatHistoryTime(item.created_at)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({ open: true, mode: "single", id: item.id })
                            }
                            className="p-1.5 rounded-lg text-muted hover:text-rose-600 hover:bg-rose-50 transition"
                            aria-label="Delete record"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </>
        )}

        {/* Detail Modal */}
        {selectedDetail && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl bg-white border border-border shadow-float p-5 space-y-3 animate-fade-slide-up">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <SourceBadge source={selectedDetail.details?.source} />
                    {selectedDetail.severity && <SeverityBadge level={selectedDetail.severity} />}
                  </div>
                  <h3 className="text-base font-extrabold text-ink">{selectedDetail.title}</h3>
                  <p className="text-xs text-secondary font-bold mt-0.5">
                    {selectedDetail.result_label}
                    {selectedDetail.confidence ? ` (${selectedDetail.confidence}%)` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDetail(null);
                    if (searchParams.has("open")) {
                      searchParams.delete("open");
                      setSearchParams(searchParams);
                    }
                  }}
                  className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-panel2"
                >
                  <X size={16} />
                </button>
              </div>

              {selectedDetail.input_summary && (
                <p className="text-xs text-muted bg-panel2/60 rounded-xl p-2.5">
                  <strong>Input:</strong> {selectedDetail.input_summary}
                </p>
              )}

              {selectedDetail.details?.findings && (
                <p className="text-xs text-ink leading-relaxed">
                  {selectedDetail.details.findings}
                </p>
              )}

              {selectedDetail.details?.explanation && (
                <p className="text-xs text-ink leading-relaxed">
                  {selectedDetail.details.explanation}
                </p>
              )}

              {selectedDetail.details?.metrics?.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-bold text-ink">Lab Metrics</p>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedDetail.details.metrics.map((m, i) => (
                      <div key={i} className="rounded-lg border border-border p-2 text-xs">
                        <p className="text-muted text-[10px]">{m.name}</p>
                        <p className="font-bold text-ink">{m.value}</p>
                        <SeverityBadge level={m.status} className="mt-1" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(selectedDetail.details?.recommendations || selectedDetail.details?.treatment_suggestions)?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-ink mb-1">Recommendations</p>
                  <ul className="text-xs text-muted space-y-1 list-disc list-inside">
                    {(selectedDetail.details.recommendations || selectedDetail.details.treatment_suggestions).map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              <MedicalDisclaimer text={selectedDetail.details?.disclaimer} />
            </div>
          </div>
        )}

        <ConfirmDialog
          open={confirmState.open}
          danger
          loading={deleting}
          title={confirmState.mode === "clear" ? "Clear all history?" : "Delete this record?"}
          message={
            confirmState.mode === "clear"
              ? "This permanently deletes all saved symptom checks, report scans, and injury analyses under your account."
              : "This permanently deletes this analysis record from your account."
          }
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setConfirmState({ open: false, mode: null, id: null })}
        />
      </div>
    </div>
  );
}
