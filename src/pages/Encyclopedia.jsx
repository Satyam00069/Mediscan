import { useEffect, useState } from "react";
import { Search, Sparkles, BookOpen, X } from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import SeverityBadge from "../components/SeverityBadge.jsx";
import SourceBadge from "../components/SourceBadge.jsx";
import MedicalDisclaimer from "../components/MedicalDisclaimer.jsx";
import { getEncyclopedia, lookupDisease } from "../api/client.js";
import { useLanguage } from "../context/LanguageContext.jsx";

const FILTERS = [
  "All",
  "Common",
  "Viral",
  "Bacterial",
  "Parasitic",
  "Respiratory",
  "Neurological",
  "Digestive",
  "Cardiovascular",
  "Musculoskeletal",
  "Injury",
];

export default function Encyclopedia() {
  const { language, t } = useLanguage();
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  const [detail, setDetail] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState(null);

  useEffect(() => {
    getEncyclopedia(query, filter).then(setItems).catch(() => setItems([]));
  }, [query, filter]);

  const openConditionDetail = async (term) => {
    const q = (term || query || "").trim();
    if (!q) return;
    setLookupLoading(true);
    setLookupError(null);
    try {
      const data = await lookupDisease(q, language);
      setDetail(data);
    } catch (e) {
      setLookupError(
        e.response?.data?.detail || e.message || "Could not look up this condition."
      );
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="page-enter">
      <TopBar showBack title={t("encyclopedia")} />
      <div className="px-5 md:px-8 lg:px-10 pb-8 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-ink">{t("medicalEncyclopedia")}</h2>
          <p className="text-muted text-xs sm:text-sm mt-1">
            Browse conditions, symptoms, and general care guidance from the verified knowledge base.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-panel border border-border rounded-xl2 px-4 py-2.5 shadow-soft">
          <Search size={16} className="text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && query.trim() && openConditionDetail(query)}
            placeholder={t("searchConditions")}
            className="bg-transparent outline-none text-sm w-full placeholder:text-muted"
          />
          {query.trim() && (
            <button
              type="button"
              onClick={() => openConditionDetail(query)}
              disabled={lookupLoading}
              className="btn-primary text-xs px-3 py-1.5 shrink-0"
            >
              <Sparkles size={13} />
              {lookupLoading ? "Looking up…" : "Lookup"}
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap border transition ${
                filter === f
                  ? "bg-primary text-white border-primary font-semibold"
                  : "bg-panel border-border text-muted hover:text-ink"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {lookupError && <p className="text-xs text-red-600">{lookupError}</p>}

        {/* Active Detail Card */}
        {detail && (
          <section className="card-surface border-primary/40 p-5 space-y-3 animate-fade-slide-up">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <SourceBadge source={detail.source} />
                  <SeverityBadge level={detail.risk_level} />
                  <span className="text-[11px] text-muted">{detail.category}</span>
                </div>
                <h3 className="text-lg font-extrabold text-ink">{detail.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-panel2"
                aria-label="Close detail"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-ink leading-relaxed">{detail.description}</p>
            {detail.symptoms && (
              <p className="text-xs text-muted">
                <strong className="text-ink">Common symptoms: </strong>
                {detail.symptoms}
              </p>
            )}
            {detail.causes && (
              <p className="text-xs text-muted">
                <strong className="text-ink">Common causes: </strong>
                {detail.causes}
              </p>
            )}

            {detail.treatment?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-ink mb-1">General Care & Next Steps</p>
                <ul className="text-xs text-muted space-y-1 list-disc list-inside">
                  {detail.treatment.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <MedicalDisclaimer text={detail.disclaimer} />
          </section>
        )}

        {/* Condition Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {items.map((c) => (
            <div key={c.name} className="card-surface card-hover p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-sm text-ink">{c.name}</p>
                  <SeverityBadge level={c.risk} />
                </div>
                <p className="text-[10px] font-semibold text-primary mt-0.5">{c.category}</p>
                <p className="text-xs text-muted mt-2 line-clamp-2">{c.description}</p>
                <p className="text-[11px] mt-2 text-ink/80 line-clamp-2">
                  <span className="text-muted">Symptoms: </span>
                  {c.symptoms}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openConditionDetail(c.name)}
                className="text-primary font-bold text-xs mt-3 inline-flex items-center gap-1 hover:underline self-start"
              >
                <BookOpen size={12} /> Read More →
              </button>
            </div>
          ))}
        </div>

        {items.length === 0 && (
          <div className="card-surface border-dashed p-6 text-center space-y-3">
            <p className="text-sm text-muted">
              No matching catalog entries for &ldquo;{query}&rdquo;.
            </p>
            {query.trim() && (
              <button
                type="button"
                onClick={() => openConditionDetail(query)}
                disabled={lookupLoading}
                className="btn-primary text-xs"
              >
                <Sparkles size={14} />
                {lookupLoading ? "Looking up…" : `Look up "${query}"`}
              </button>
            )}
          </div>
        )}

        <MedicalDisclaimer />
      </div>
    </div>
  );
}
