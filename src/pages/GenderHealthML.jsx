import { useEffect, useMemo, useState } from "react";
import { Users, Search, AlertTriangle, Activity, Stethoscope, Info } from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import ConfidenceBar from "../components/ConfidenceBar.jsx";
import SeverityBadge from "../components/SeverityBadge.jsx";
import SourceBadge from "../components/SourceBadge.jsx";
import MedicalDisclaimer from "../components/MedicalDisclaimer.jsx";
import {
  getGenderStatus,
  getGenderSymptoms,
  getGenderInjuries,
  predictGenderSymptoms,
  predictGenderInjury,
} from "../api/client.js";
import { getProfile } from "../utils/profile.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function GenderHealthML() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const profileGender = (user?.gender || getProfile().gender || "").toLowerCase();

  const [mode, setMode] = useState("symptom"); // symptom | injury
  const [status, setStatus] = useState(null);
  const [symptomsList, setSymptomsList] = useState([]);
  const [injuriesList, setInjuriesList] = useState([]);
  const [bodyParts, setBodyParts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [selectedInjury, setSelectedInjury] = useState("");
  const [selectedBodyPart, setSelectedBodyPart] = useState("");
  const [gender, setGender] = useState(
    profileGender === "male" || profileGender === "female" ? profileGender : "unknown"
  );
  const [intensity, setIntensity] = useState(0.7);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getGenderStatus().then(setStatus).catch(() => {});
    getGenderSymptoms().then((d) => setSymptomsList(d.items || [])).catch(() => {});
    getGenderInjuries()
      .then((d) => {
        setInjuriesList(d.items || []);
        setBodyParts(d.body_parts || []);
      })
      .catch(() => {});
  }, []);

  const filteredSymptoms = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return symptomsList;
    return symptomsList.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.category || "").toLowerCase().includes(q)
    );
  }, [symptomsList, search]);

  const filteredInjuries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return injuriesList.filter((inj) => {
      const matchSearch =
        !q ||
        inj.name.toLowerCase().includes(q) ||
        (inj.body_part || "").toLowerCase().includes(q) ||
        (inj.category || "").toLowerCase().includes(q);
      const matchBp = !selectedBodyPart || inj.body_part === selectedBodyPart;
      return matchSearch && matchBp;
    });
  }, [injuriesList, search, selectedBodyPart]);

  const toggleSymptom = (name) => {
    setSelectedSymptoms((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const runPrediction = async () => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      if (mode === "symptom") {
        if (selectedSymptoms.length === 0) {
          setError("Please select at least one symptom from the catalog.");
          setLoading(false);
          return;
        }
        const data = await predictGenderSymptoms({
          symptoms: selectedSymptoms,
          gender,
          intensity,
        });
        setResult(data);
      } else {
        if (!selectedInjury && !selectedBodyPart) {
          setError("Select an injury type and/or body part.");
          setLoading(false);
          return;
        }
        const data = await predictGenderInjury({
          injuryHint: selectedInjury || undefined,
          bodyPart: selectedBodyPart || undefined,
          gender,
          intensity,
        });
        setResult(data);
      }
    } catch (e) {
      setError(e.response?.data?.detail || e.message || "Prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-enter">
      <TopBar showBack title={t("genderHealth")} />
      <div className="px-5 md:px-8 lg:px-10 pb-8 space-y-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-800 flex items-center justify-center shrink-0">
              <Users size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-ink">{t("genderAwareTitle")}</h2>
              <p className="text-xs text-muted">{t("genderAwareSub")}</p>
            </div>
          </div>
          {status && (
            <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-panel border border-border text-muted">
              Catalog: {symptomsList.length} symptoms · {injuriesList.length} injuries
            </span>
          )}
        </div>

        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 flex items-start gap-2 text-xs text-sky-900">
          <Info size={15} className="shrink-0 mt-0.5 text-primary" />
          <span>
            <strong>Model scope & limitations:</strong> Gender-aware models surface male/female
            contextual notes from a structured knowledge base. Biological sex, hormones, age,
            pregnancy status, and medical history vary individually — gender is not a complete
            clinical substitute.
          </span>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-2 p-1 rounded-xl bg-panel border border-border max-w-md">
          <button
            type="button"
            onClick={() => {
              setMode("symptom");
              setResult(null);
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              mode === "symptom" ? "bg-primary text-white" : "text-muted hover:text-ink"
            }`}
          >
            <Stethoscope size={14} /> Symptoms ({symptomsList.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("injury");
              setResult(null);
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              mode === "injury" ? "bg-primary text-white" : "text-muted hover:text-ink"
            }`}
          >
            <Activity size={14} /> Injuries ({injuriesList.length})
          </button>
        </div>

        <div className="lg:grid lg:grid-cols-[1fr_390px] lg:gap-6 lg:items-start">
          <div className="space-y-4">
            {/* Gender & intensity */}
            <section className="card-surface p-4 space-y-4">
              <div>
                <p className="text-xs font-bold text-ink mb-2">{t("whoIsThisFor")}</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "male", label: t("male") },
                    { id: "female", label: t("female") },
                    { id: "unknown", label: t("preferNot") },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGender(g.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                        gender === g.id
                          ? "bg-primary/10 border-primary text-primary"
                          : "bg-panel2/50 border-border text-muted hover:text-ink"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-ink">{t("intensityLabel")}</span>
                  <span className="font-bold text-primary">{Math.round(intensity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1.0}
                  step={0.05}
                  value={intensity}
                  onChange={(e) => setIntensity(parseFloat(e.target.value))}
                  className="w-full accent-sky-600 h-1.5 rounded-full cursor-pointer"
                />
              </div>
            </section>

            {/* Catalog selector */}
            <section className="card-surface p-4 space-y-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    mode === "symptom"
                      ? "Search symptom catalog…"
                      : "Search injury type or body part…"
                  }
                  className="input-field pl-9 py-2 text-xs"
                />
              </div>

              {mode === "symptom" ? (
                <div className="max-h-72 overflow-y-auto flex flex-wrap gap-1.5 pr-1">
                  {filteredSymptoms.map((s) => {
                    const active = selectedSymptoms.includes(s.name);
                    return (
                      <button
                        key={s.name}
                        type="button"
                        onClick={() => toggleSymptom(s.name)}
                        className={`px-3 py-1.5 rounded-full text-xs border transition ${
                          active
                            ? "bg-primary text-white border-primary font-semibold"
                            : "bg-panel2/50 border-border text-ink hover:border-accent"
                        }`}
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] font-semibold text-muted">Body part</label>
                    <select
                      value={selectedBodyPart}
                      onChange={(e) => setSelectedBodyPart(e.target.value)}
                      className="input-field mt-1 text-xs"
                    >
                      <option value="">All body parts</option>
                      {bodyParts.map((bp) => (
                        <option key={bp} value={bp}>
                          {bp}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="max-h-60 overflow-y-auto flex flex-wrap gap-1.5 pr-1">
                    {filteredInjuries.map((inj) => {
                      const active = selectedInjury === inj.name;
                      return (
                        <button
                          key={inj.name}
                          type="button"
                          onClick={() => setSelectedInjury(active ? "" : inj.name)}
                          className={`px-3 py-1.5 rounded-full text-xs border transition ${
                            active
                              ? "bg-primary text-white border-primary font-semibold"
                              : "bg-panel2/50 border-border text-ink hover:border-accent"
                          }`}
                        >
                          {inj.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={runPrediction}
                className="w-full btn-primary py-3 text-sm"
              >
                {loading ? t("analyzingGender") : t("runGenderPredict")}
              </button>

              {error && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-3">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </section>
          </div>

          {/* Result Panel */}
          <div className="mt-5 lg:mt-0 space-y-4">
            {!result && !loading && (
              <div className="card-surface p-8 text-center border-dashed">
                <Users size={28} className="mx-auto text-primary mb-2" />
                <p className="text-sm font-bold text-ink">Select from the catalog</p>
                <p className="text-xs text-muted mt-1">
                  Choose symptoms or an injury type along with optional gender context to inspect
                  predictions and gender-specific notes.
                </p>
              </div>
            )}

            {result && (
              <div className="space-y-4 animate-fade-slide-up">
                <div className="card-surface p-5 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <SourceBadge source="gender_ml" />
                    <SeverityBadge level={result.severity} />
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-panel2 border border-border text-ink capitalize">
                      {result.gender}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-muted">{result.category}</p>
                    <h3 className="text-lg font-extrabold text-ink">{result.condition}</h3>
                  </div>
                  <ConfidenceBar value={result.confidence} size="md" />
                  <p className="text-xs text-muted leading-relaxed">{result.explanation}</p>
                </div>

                {result.gender_notes && (
                  <div className="rounded-xl2 p-4 border bg-sky-50 border-sky-200 text-xs text-ink">
                    <p className="font-bold text-primary mb-1">{t("genderNotes")}</p>
                    <p className="leading-relaxed">{result.gender_notes}</p>
                  </div>
                )}

                {result.probabilities?.length > 0 && (
                  <div className="card-surface p-4 space-y-2">
                    <p className="text-xs font-bold text-ink">Model Match Breakdown</p>
                    {result.probabilities.slice(0, 5).map((p, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-[11px]">
                          <span className="font-medium text-ink">{p.condition}</span>
                          <span className="text-muted">{p.severity}</span>
                        </div>
                        <ConfidenceBar value={p.confidence} />
                      </div>
                    ))}
                  </div>
                )}

                <div className="card-surface p-4 space-y-2">
                  <p className="text-xs font-bold text-ink">{t("recommendations")}</p>
                  <ul className="text-xs text-muted space-y-1">
                    {(result.recommendations || []).map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                </div>

                <MedicalDisclaimer
                  text={`${result.disclaimer} ${result.limitations || ""}`}
                  emergency={result.red_flags}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
