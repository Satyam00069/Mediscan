import { useEffect, useState } from "react";
import {
  BrainCircuit,
  Thermometer,
  Brain,
  Wind,
  BatteryLow,
  Bone,
  AlertTriangle,
  Stethoscope,
  CheckCircle2,
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import TopBar from "../components/TopBar.jsx";
import LanguageToggle from "../components/LanguageToggle.jsx";
import ConfidenceBar from "../components/ConfidenceBar.jsx";
import ResultEmptyState from "../components/ResultEmptyState.jsx";
import SourceBadge from "../components/SourceBadge.jsx";
import MedicalDisclaimer from "../components/MedicalDisclaimer.jsx";
import { getMLSymptomStatus, predictML } from "../api/client.js";
import { getProfile } from "../utils/profile.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const SLIDERS = [
  { key: "fever", label: "Fever (°F)", icon: Thermometer, min: 97, max: 105, step: 0.1, default: 98.6 },
  { key: "headache", label: "Headache (0–10)", icon: Brain, min: 0, max: 10, step: 0.5, default: 2 },
  { key: "cough", label: "Cough (0–10)", icon: Wind, min: 0, max: 10, step: 0.5, default: 1 },
  { key: "fatigue", label: "Fatigue (0–10)", icon: BatteryLow, min: 0, max: 10, step: 0.5, default: 3 },
  { key: "bodyPain", label: "Body Pain (0–10)", icon: Bone, min: 0, max: 10, step: 0.5, default: 1 },
];

export default function MLSymptomPredictor() {
  const { language, setLanguage, t } = useLanguage();
  const { user } = useAuth();
  const [values, setValues] = useState(() =>
    Object.fromEntries(SLIDERS.map((s) => [s.key, s.default]))
  );
  const [modelStatus, setModelStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getMLSymptomStatus().then(setModelStatus).catch(() => setModelStatus({ ready: false }));
  }, []);

  const updateValue = (key, val) => setValues((prev) => ({ ...prev, [key]: parseFloat(val) }));

  const predict = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const profile = getProfile();
      const data = await predictML({
        ...values,
        language,
        gender: user?.gender || profile.gender || undefined,
      });
      setResult(data);
    } catch (e) {
      setError(
        e.response?.data?.detail ||
          e.message ||
          "Could not run prediction. Make sure the backend API and trained model are available."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-enter">
      <TopBar showBack title={t("mlPredictor")} />
      <div className="px-5 md:px-8 lg:px-10 pb-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center shrink-0">
              <BrainCircuit size={20} className="text-teal-700" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-ink">{t("mlPredictor")}</h2>
              <p className="text-xs text-muted">
                Trained RandomForest classifier (5 numeric features) + offline guidance
              </p>
            </div>
          </div>
          <LanguageToggle value={language} onChange={setLanguage} />
        </div>

        {modelStatus && (
          <div
            className={`mt-4 rounded-xl px-3.5 py-2.5 text-xs border flex items-center gap-2 ${
              modelStatus.ready
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            {modelStatus.ready ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
            <span>
              {modelStatus.ready
                ? `Model ready (${modelStatus.classes?.length || 0} trained conditions)`
                : "ML symptom model is currently unavailable on the server."}
            </span>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-[1fr_400px] lg:gap-6 lg:items-start mt-5">
          <div>
            <section className="card-surface p-4 md:p-5">
              <h3 className="text-sm font-bold text-ink mb-4">{t("rateYourSymptoms")}</h3>
              <div className="space-y-5">
                {SLIDERS.map(({ key, label, icon: Icon, min, max, step }) => (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                        <Icon size={14} className="text-primary shrink-0" />
                        {label}
                      </span>
                      <span className="text-xs font-bold text-primary bg-panel2 px-2 py-0.5 rounded-full">
                        {values[key]}
                        {key === "fever" ? "°F" : "/10"}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={values[key]}
                      onChange={(e) => updateValue(key, e.target.value)}
                      className="w-full accent-sky-600 h-1.5 rounded-full cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={predict}
                disabled={loading || modelStatus?.ready === false}
                className="w-full mt-6 btn-primary py-3 text-sm"
              >
                {loading ? t("analyzing") : t("predictTreatment")}
              </button>

              {error && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg p-3 mt-3">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </section>
          </div>

          <div className="mt-5 lg:mt-0">
            {!result && !loading && (
              <ResultEmptyState
                title={t("yourPredictionHere")}
                subtitle={t("predictionSubtitle")}
              />
            )}

            {loading && (
              <div className="card-surface p-5 animate-pulse space-y-3">
                <div className="h-4 bg-panel2 rounded w-2/3" />
                <div className="h-3 bg-panel2 rounded w-full" />
                <div className="h-3 bg-panel2 rounded w-5/6" />
              </div>
            )}

            {result && (
              <div className="space-y-4 animate-fade-slide-up">
                <div className="card-surface p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <SourceBadge source={result.source || "ml_offline"} />
                    {result.gender && result.gender !== "unknown" && (
                      <span className="text-[11px] font-bold text-primary">
                        Gender context: {result.gender}
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Stethoscope size={15} className="text-primary" />
                      <p className="text-xs text-muted">{t("mostLikelyCondition")}</p>
                    </div>
                    <h3 className="text-lg font-extrabold text-ink">{result.disease}</h3>
                  </div>

                  <ConfidenceBar value={result.confidence} size="md" />
                  {result.confidence_note && (
                    <p className="text-[10px] text-muted">{result.confidence_note}</p>
                  )}
                  <p className="text-xs text-muted leading-relaxed">{result.explanation}</p>
                </div>

                {result.probabilities?.length > 0 && (
                  <div className="card-surface p-4">
                    <p className="text-xs font-bold text-ink mb-2">Model Class Probabilities</p>
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={result.probabilities.slice(0, 5)}
                          layout="vertical"
                          margin={{ left: 10, right: 16 }}
                        >
                          <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} />
                          <YAxis
                            type="category"
                            dataKey="disease"
                            width={100}
                            tick={{ fontSize: 10 }}
                          />
                          <Tooltip formatter={(v) => `${v}%`} />
                          <Bar dataKey="confidence" fill="#0D9488" radius={[0, 6, 6, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {result.gender_notes ? (
                  <div className="rounded-xl2 p-4 border bg-sky-50 border-sky-200 text-xs text-ink">
                    <p className="font-bold text-primary mb-1">{t("genderNotes")}</p>
                    <p className="leading-relaxed">{result.gender_notes}</p>
                  </div>
                ) : null}

                <div className="card-surface p-4">
                  <p className="text-xs font-bold text-ink mb-2">{t("recommendations")}</p>
                  <ul className="space-y-1.5 text-xs text-muted">
                    {result.recommendations.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                </div>

                <div className="card-surface p-4 border-emerald-200">
                  <p className="text-xs font-bold text-emerald-700 mb-2">{t("basicTreatment")}</p>
                  <ul className="space-y-1.5 text-xs text-muted">
                    {result.treatment.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <MedicalDisclaimer
                  text={result.disclaimer}
                  emergency={result.when_to_see_doctor}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
