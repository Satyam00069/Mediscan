import { useEffect, useMemo, useState } from "react";
import {
  Cpu,
  Plus,
  X,
  MapPin,
  Waves,
  Sparkles,
  AlertCircle,
  Search,
  Clock,
  Thermometer,
  Wind,
  Brain,
  Flame,
  BatteryLow,
  Frown,
  HeartPulse,
  Bone,
  RotateCw,
  Droplet,
  CircleDot,
  MoveVertical,
  Mic,
  Fingerprint,
  CircleDashed,
  Zap,
  Moon,
  Activity,
  Grip,
} from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import ResultSkeleton from "../components/ResultSkeleton.jsx";
import SymptomResultCard from "../components/SymptomResultCard.jsx";
import ResultEmptyState from "../components/ResultEmptyState.jsx";
import LanguageToggle from "../components/LanguageToggle.jsx";
import { checkSymptoms, getGenderSymptoms } from "../api/client.js";
import { getProfile } from "../utils/profile.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { translateSymptomLabel } from "../utils/i18n.js";

const POPULAR = [
  { label: "Fever", icon: Thermometer },
  { label: "Cough", icon: Wind },
  { label: "Headache", icon: Brain },
  { label: "Sore Throat", icon: Flame },
  { label: "Fatigue", icon: BatteryLow },
  { label: "Nausea", icon: Frown },
  { label: "Chest Pain", icon: HeartPulse },
  { label: "Body Ache", icon: Bone },
  { label: "Dizziness", icon: RotateCw },
  { label: "Runny Nose", icon: Droplet },
];

const BODY_PARTS = [
  { label: "Head", icon: Brain },
  { label: "Chest", icon: HeartPulse },
  { label: "Abdomen", icon: CircleDot },
  { label: "Back", icon: MoveVertical },
  { label: "Throat", icon: Mic },
  { label: "Joints/Limbs", icon: Bone },
  { label: "Skin", icon: Fingerprint },
  { label: "Other", icon: CircleDashed },
];

const PAIN_TYPES = [
  { label: "Sharp", icon: Zap },
  { label: "Dull", icon: Moon },
  { label: "Burning", icon: Flame },
  { label: "Throbbing", icon: Activity },
  { label: "Tight/Pressure", icon: Grip },
  { label: "Cramping", icon: Waves },
];

const DURATIONS = ["< 24 hours", "1–3 days", "4–7 days", "1–2 weeks", "2+ weeks"];

const chip = (active) =>
  `flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm border transition-all duration-150 active:scale-95 ${
    active
      ? "bg-primary/10 border-primary text-primary font-semibold"
      : "bg-panel border-border text-muted hover:border-accent/50 hover:text-ink"
  }`;

export default function SymptomCheckerLocal() {
  const { language, setLanguage, t } = useLanguage();
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [customSymptom, setCustomSymptom] = useState("");
  const [painLocation, setPainLocation] = useState(null);
  const [painType, setPainType] = useState(null);
  const [duration, setDuration] = useState(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getGenderSymptoms()
      .then((d) => setCatalog(d.items || []))
      .catch(() => setCatalog([]));
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return [];
    return catalog
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          (item.category || "").toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [catalog, catalogSearch]);

  const toggle = (symptom) => {
    setSelected((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  const addCustomSymptom = () => {
    const value = customSymptom.trim();
    if (value && !selected.includes(value)) {
      setSelected((prev) => [...prev, value]);
    }
    setCustomSymptom("");
  };

  const analyze = async () => {
    if (selected.length === 0) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const profile = getProfile();
      const data = await checkSymptoms(selected, {
        painLocation,
        painDescription: painType,
        duration: duration || undefined,
        notes: notes || undefined,
        language,
        gender: user?.gender || profile.gender || undefined,
      });
      setResult(data);
    } catch (e) {
      setError(
        e.response?.data?.detail ||
          e.message ||
          "Could not analyze symptoms. Please verify the backend API is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const contextLine =
    painLocation || painType || duration
      ? `Context: ${[
          painLocation ? `area ${painLocation.toLowerCase()}` : null,
          painType ? `${painType.toLowerCase()} sensation` : null,
          duration ? `duration ${duration}` : null,
        ]
          .filter(Boolean)
          .join(" · ")}`
      : null;

  return (
    <div className="page-enter">
      <TopBar showBack title={t("aiSymptomChecker")} />
      <div className="px-5 md:px-8 lg:px-10 pb-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Cpu size={20} className="text-primary" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-ink">{t("aiSymptomChecker")}</h2>
              <p className="text-xs text-muted">{t("onDeviceGuide")}</p>
            </div>
          </div>
          <LanguageToggle value={language} onChange={setLanguage} />
        </div>

        <div className="lg:grid lg:grid-cols-[1fr_390px] lg:gap-6 lg:items-start mt-5">
          <div>
            <section className="card-surface p-4 md:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-ink">{t("whatFeeling")}</h3>
                <span className="text-[11px] font-semibold text-primary">
                  {selected.length} {t("selected")}
                </span>
              </div>

              {/* Searchable full catalog */}
              {catalog.length > 0 && (
                <div className="mb-3">
                  <div className="relative">
                    <Search
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder={`Search ${catalog.length} catalog symptoms…`}
                      className="input-field pl-9 py-2 text-xs"
                    />
                  </div>
                  {filteredCatalog.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2 p-2.5 rounded-xl bg-panel2/70 border border-border">
                      {filteredCatalog.map((item) => (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => {
                            if (!selected.includes(item.name)) {
                              setSelected((p) => [...p, item.name]);
                            }
                            setCatalogSearch("");
                          }}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white border border-border hover:border-primary text-ink"
                        >
                          + {item.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                {POPULAR.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggle(label)}
                    className={chip(selected.includes(label))}
                  >
                    <Icon size={14} className="shrink-0" />
                    <span className="truncate">{translateSymptomLabel(label, language)}</span>
                  </button>
                ))}
              </div>

              <div className="flex gap-2 mt-4">
                <input
                  value={customSymptom}
                  onChange={(e) => setCustomSymptom(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addCustomSymptom()}
                  placeholder={t("addSymptom")}
                  className="input-field flex-1 min-w-0"
                />
                <button
                  type="button"
                  onClick={addCustomSymptom}
                  className="w-10 h-10 shrink-0 rounded-xl bg-primary text-white flex items-center justify-center hover:opacity-90 active:scale-95 transition"
                  aria-label="Add custom symptom"
                >
                  <Plus size={18} />
                </button>
              </div>

              {selected.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
                  {selected.map((s) => (
                    <span
                      key={s}
                      className="flex items-center gap-1.5 bg-panel2 border border-border text-xs font-medium px-3 py-1.5 rounded-full animate-pop-in"
                    >
                      {translateSymptomLabel(s, language)}
                      <button
                        type="button"
                        onClick={() => toggle(s)}
                        aria-label={`Remove ${s}`}
                        className="text-muted hover:text-ink"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Context: Duration, Location, Quality, Notes */}
            <section className="card-surface p-4 md:p-5 mt-4 space-y-5">
              <div>
                <h3 className="text-sm font-semibold mb-2.5 flex items-center gap-1.5 text-ink">
                  <Clock size={14} className="text-primary" /> How long have you had these symptoms?{" "}
                  <span className="text-muted text-xs font-normal">{t("optional")}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {DURATIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDuration(duration === d ? null : d)}
                      className={chip(duration === d)}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-2.5 flex items-center gap-1.5 text-ink">
                  <MapPin size={14} className="text-primary" /> {t("whereHurt")}{" "}
                  <span className="text-muted text-xs font-normal">{t("optional")}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {BODY_PARTS.map(({ label, icon: Icon }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setPainLocation(painLocation === label ? null : label)}
                      className={chip(painLocation === label)}
                    >
                      <Icon size={14} className="shrink-0" />
                      {translateSymptomLabel(label, language)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-2.5 flex items-center gap-1.5 text-ink">
                  <Waves size={14} className="text-primary" /> {t("whatFeel")}{" "}
                  <span className="text-muted text-xs font-normal">{t("optional")}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {PAIN_TYPES.map(({ label, icon: Icon }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setPainType(painType === label ? null : label)}
                      className={chip(painType === label)}
                    >
                      <Icon size={14} className="shrink-0" />
                      {translateSymptomLabel(label, language)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-2 text-ink">{t("anythingElse")}</h3>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder={t("notesPlaceholder")}
                  className="input-field resize-none"
                />
              </div>
            </section>

            <button
              type="button"
              onClick={analyze}
              disabled={selected.length === 0 || loading}
              className="w-full btn-primary py-3.5 mt-4 shadow-glow"
            >
              <Sparkles size={17} className={loading ? "animate-spin" : ""} />
              {loading ? t("analyzing") : t("analyze")}
            </button>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl2 p-4 flex gap-3 mt-4 animate-fade-slide-up">
                <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-red-700">{t("couldntAnalyze")}</p>
                  <p className="text-xs text-red-600 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            <div className="lg:hidden">
              {loading && <ResultSkeleton />}
              {!loading && result && (
                <SymptomResultCard
                  result={result}
                  contextLine={contextLine}
                  symptoms={selected}
                  patientName={getProfile().name}
                />
              )}
            </div>
          </div>

          <div className="hidden lg:block lg:sticky lg:top-20">
            {loading && <ResultSkeleton />}
            {!loading && result && (
              <SymptomResultCard
                result={result}
                contextLine={contextLine}
                symptoms={selected}
                patientName={getProfile().name}
              />
            )}
            {!loading && !result && (
              <ResultEmptyState
                title={t("emptyResultTitle")}
                subtitle={t("emptyResultSubtitle")}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
