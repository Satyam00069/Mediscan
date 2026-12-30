import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Stethoscope,
  FileText,
  Activity,
  BookOpen,
  History as HistoryIcon,
  User,
  ArrowRight,
  Lightbulb,
  Sparkles,
  BrainCircuit,
  BadgePlus,
  Users,
  Cpu,
  RefreshCw,
  LogIn,
  ShieldCheck,
  BarChart3,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import TopBar from "../components/TopBar.jsx";
import LanguageToggle from "../components/LanguageToggle.jsx";
import SeverityBadge from "../components/SeverityBadge.jsx";
import MedicalDisclaimer from "../components/MedicalDisclaimer.jsx";
import { getHealthStatus, getHistory, getHistoryAnalytics } from "../api/client.js";
import { getProfile } from "../utils/profile.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const EDUCATIONAL_TOPICS = [
  {
    title: "Hydration & Fever Recovery",
    body: "Fluids (water, clear broths, oral rehydration solution) help regulate body temperature and replace losses during mild viral illness.",
  },
  {
    title: "Reading Lab Reference Ranges",
    body: "Standard laboratory reference intervals vary by testing method, age, sex, and pregnancy status. Always review results with your ordering clinician.",
  },
  {
    title: "Basic Wound Hygiene",
    body: "For minor superficial scrapes, gentle rinsing with clean running water reduces debris before covering with a clean dressing.",
  },
  {
    title: "Sleep & Immune Health",
    body: "Consistent 7–9 hour sleep schedules support metabolic regulation, blood pressure stability, and immune recovery.",
  },
  {
    title: "When to Seek Urgent Care",
    body: "Sudden chest pressure, trouble breathing, severe bleeding, confusion, or one-sided weakness require immediate emergency medical attention.",
  },
];

const ICONS = { symptom: Stethoscope, report: FileText, injury: Activity, consult: BadgePlus };

function greetingKey() {
  const h = new Date().getHours();
  if (h < 12) return "greetingMorning";
  if (h < 17) return "greetingAfternoon";
  return "greetingEvening";
}

export default function Home({ onOpenAuth }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const [recent, setRecent] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [health, setHealth] = useState(null);
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * EDUCATIONAL_TOPICS.length));

  const displayName = user?.name || getProfile().name;
  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    getHealthStatus().then(setHealth).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setRecent([]);
      setAnalytics(null);
      return;
    }
    getHistory()
      .then((all) => setRecent(all.slice(0, 4)))
      .catch(() => setRecent([]));
    getHistoryAnalytics()
      .then(setAnalytics)
      .catch(() => setAnalytics(null));
  }, [isAuthenticated]);

  const QUICK_ACCESS = [
    {
      to: "/ai-checker",
      label: t("symptomChecker"),
      sub: "AI + offline triage & red flags",
      icon: Stethoscope,
      bg: "bg-sky-100",
      fg: "text-sky-700",
    },
    {
      to: "/ml-checker",
      label: t("mlPredictor"),
      sub: "RandomForest severity scoring",
      icon: BrainCircuit,
      bg: "bg-teal-100",
      fg: "text-teal-700",
    },
    {
      to: "/gender-health",
      label: t("genderHealth"),
      sub: "Gender-aware symptom & injury ML",
      icon: Users,
      bg: "bg-cyan-100",
      fg: "text-cyan-700",
    },
    {
      to: "/injury",
      label: t("injury"),
      sub: "OpenCV quality + injury ML",
      icon: Activity,
      bg: "bg-rose-100",
      fg: "text-rose-700",
    },
    {
      to: "/reports",
      label: t("reports"),
      sub: "OpenCV OCR + lab ML + compare",
      icon: FileText,
      bg: "bg-violet-100",
      fg: "text-violet-700",
    },
    {
      to: "/consult",
      label: t("doctorConsult"),
      sub: "Directory & consultation bookings",
      icon: BadgePlus,
      bg: "bg-emerald-100",
      fg: "text-emerald-700",
      badge: t("free"),
    },
    {
      to: "/encyclopedia",
      label: t("encyclopedia"),
      sub: "Conditions, symptoms & care",
      icon: BookOpen,
      bg: "bg-amber-100",
      fg: "text-amber-700",
    },
    {
      to: "/history",
      label: t("history"),
      sub: "Past assessments & reports",
      icon: HistoryIcon,
      bg: "bg-emerald-100",
      fg: "text-emerald-700",
    },
    {
      to: "/profile",
      label: t("profile"),
      sub: "Account & health preferences",
      icon: User,
      bg: "bg-indigo-100",
      fg: "text-indigo-700",
    },
  ];

  const totals = analytics?.totals || null;
  const loadedModelsCount = health?.ml_models
    ? Object.values(health.ml_models).filter(Boolean).length
    : null;
  const totalModelsCount = health?.ml_models ? Object.keys(health.ml_models).length : null;
  const currentTip = EDUCATIONAL_TOPICS[tipIndex];

  return (
    <div className="page-enter">
      <TopBar title="Dashboard" />
      <div className="px-5 md:px-8 lg:px-10 pb-8 space-y-6">
        <div className="sm:hidden">
          <LanguageToggle />
        </div>

        {/* A. Welcome Section */}
        <section className="rounded-2xl bg-gradient-to-br from-primary via-accent2 to-secondary p-6 md:p-8 text-white relative overflow-hidden shadow-float">
          <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />
          <div className="absolute right-8 -bottom-12 w-32 h-32 rounded-full bg-cyan-300/15" />
          <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-white/80 text-xs font-medium uppercase tracking-wider">
                {todayLabel}
              </p>
              <p className="text-white/95 text-sm font-semibold mt-1">
                {t(greetingKey())}
                {displayName ? `, ${displayName}` : ""}
              </p>
              <h2 className="text-2xl md:text-3xl font-extrabold mt-1 tracking-tight">
                {t("howFeeling")}
              </h2>
              <p className="text-white/85 text-xs md:text-sm mt-2 leading-relaxed">
                MediScan AI brings together symptom assessment, trained ML predictors, OpenCV
                computer vision, lab report OCR, and doctor consultation management in one
                informational platform.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate("/ai-checker")}
                  className="inline-flex items-center gap-2 bg-white text-primary font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full hover:opacity-95 active:scale-95 transition shadow-sm"
                >
                  <Sparkles size={15} />
                  {t("startHealthAssessment")}
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/consult")}
                  className="inline-flex items-center gap-2 bg-white/15 border border-white/35 text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full hover:bg-white/25 active:scale-95 transition"
                >
                  <BadgePlus size={15} />
                  {t("findADoctor")}
                </button>
              </div>
            </div>

            {health && (
              <div className="glass-panel bg-white/10 border-white/20 text-white rounded-2xl p-4 md:w-64 shrink-0">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Cpu size={14} />
                  <span>Platform Readiness</span>
                </div>
                <div className="mt-2.5 space-y-1.5 text-[11px] text-white/90">
                  <div className="flex justify-between">
                    <span>ML Models Loaded</span>
                    <span className="font-bold">
                      {loadedModelsCount}/{totalModelsCount}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>OpenCV Vision</span>
                    <span className="font-bold">
                      {health.opencv?.ready ? `v${health.opencv.version}` : "Unavailable"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>OCR Engine</span>
                    <span className="font-bold">
                      {health.ocr?.tesseract_available ? "Tesseract Ready" : "PDF Layer Mode"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* B. Health Overview (Real User Backend Stats) */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm text-ink flex items-center gap-2">
              <BarChart3 size={16} className="text-primary" />
              Personal Health Activity Overview
            </h3>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
              >
                <LogIn size={13} /> Sign in to track personal records
              </button>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="card-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-primary flex items-center justify-center shrink-0">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">Private Health Records Protected</p>
                  <p className="text-xs text-muted mt-0.5 leading-relaxed">
                    Sign in or create an account to save symptom assessments, lab report scans,
                    comparisons, injury analyses, and doctor bookings privately under your profile.
                  </p>
                </div>
              </div>
              <button type="button" onClick={onOpenAuth} className="btn-primary text-xs shrink-0">
                <LogIn size={14} /> Sign In / Register
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { label: "Total Analyses", value: totals?.analyses ?? 0, tone: "text-primary" },
                  { label: "Symptom Checks", value: totals?.symptom ?? 0, tone: "text-sky-700" },
                  { label: "Reports Scanned", value: totals?.report ?? 0, tone: "text-violet-700" },
                  { label: "Injury Analyses", value: totals?.injury ?? 0, tone: "text-rose-700" },
                  { label: "Consult Bookings", value: totals?.consultations ?? 0, tone: "text-teal-700" },
                ].map((stat) => (
                  <div key={stat.label} className="card-surface p-4">
                    <p className="text-[11px] font-medium text-muted">{stat.label}</p>
                    <p className={`text-2xl font-extrabold mt-1 ${stat.tone}`}>{stat.value}</p>
                  </div>
                ))}
              </div>

              {/* Real Charts */}
              {analytics && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
                  <div className="card-surface p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-ink">Analysis Activity (Last 14 Days)</p>
                      <span className="text-[10px] text-muted">Usage count, not clinical trend</span>
                    </div>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analytics.activity_over_time || []}>
                          <defs>
                            <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.35} />
                              <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2EEF9" />
                          <XAxis
                            dataKey="date"
                            tickFormatter={(v) => String(v).slice(5)}
                            tick={{ fontSize: 10, fill: "#546E8A" }}
                          />
                          <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#546E8A" }} />
                          <Tooltip />
                          <Area
                            type="monotone"
                            dataKey="total"
                            name="Analyses"
                            stroke="#0F4C81"
                            strokeWidth={2}
                            fill="url(#actGrad)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="card-surface p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-ink">Analyses by Module</p>
                      <span className="text-[10px] text-muted">Saved user records</span>
                    </div>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.distribution || []}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2EEF9" />
                          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#546E8A" }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#546E8A" }} />
                          <Tooltip />
                          <Bar dataKey="count" name="Count" fill="#0D9488" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* C. Quick Access */}
        <section>
          <h3 className="font-bold text-sm text-ink mb-3">{t("quickAccess")}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {QUICK_ACCESS.map(({ to, label, sub, icon: Icon, bg, fg, badge }) => (
              <Link
                key={to}
                to={to}
                className="relative card-surface card-hover p-4"
              >
                {badge && (
                  <span className="absolute top-3 right-3 text-[9px] font-extrabold tracking-wide px-1.5 py-0.5 rounded-md bg-emerald-500 text-white">
                    {badge}
                  </span>
                )}
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                  <Icon size={18} className={fg} />
                </div>
                <p className="text-sm font-bold text-ink">{label}</p>
                <p className="text-[11px] text-muted mt-0.5">{sub}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* D. Recent Activity + E. Health Education */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="card-surface p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-ink">{t("recentActivity")}</h3>
              {recent.length > 0 && (
                <Link to="/history" className="text-primary text-xs font-semibold hover:underline">
                  {t("viewAll")}
                </Link>
              )}
            </div>
            {!isAuthenticated ? (
              <p className="text-xs text-muted">
                Sign in to view your saved symptom checks, scanned reports, and injury assessments.
              </p>
            ) : recent.length === 0 ? (
              <p className="text-xs text-muted">
                No saved records yet. Run a symptom check, report scan, or injury analysis.
              </p>
            ) : (
              <div className="space-y-2">
                {recent.map((item) => {
                  const Icon = ICONS[item.analysis_type] || FileText;
                  return (
                    <Link
                      key={item.id}
                      to={`/history?open=${item.id}`}
                      className="flex items-center justify-between bg-panel2/60 hover:bg-panel2 border border-border rounded-xl p-3 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="bg-white p-2 rounded-lg text-primary border border-border shrink-0">
                          <Icon size={16} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-ink truncate">{item.title}</p>
                          <p className="text-[11px] text-secondary font-medium truncate">
                            {item.result_label}
                            {item.confidence ? ` (${Math.round(item.confidence)}%)` : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        {item.severity && <SeverityBadge level={item.severity} />}
                        <span className="text-[10px] text-muted">
                          {new Date(item.created_at).toLocaleDateString(undefined, {
                            day: "2-digit",
                            month: "short",
                          })}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card-surface p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                    <Lightbulb size={16} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-ink">General Health Education</p>
                    <p className="text-[10px] text-muted">
                      Educational wellness info — distinct from personalized medical advice
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTipIndex((i) => (i + 1) % EDUCATIONAL_TOPICS.length)}
                  className="p-1.5 rounded-lg border border-border hover:bg-panel2 text-muted hover:text-ink transition"
                  title="Next educational topic"
                  aria-label="Next educational topic"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
              <div className="mt-3 rounded-xl bg-panel2/60 border border-border p-3.5">
                <p className="text-xs font-bold text-ink">{currentTip.title}</p>
                <p className="text-xs text-muted mt-1 leading-relaxed">{currentTip.body}</p>
              </div>
            </div>
            <p className="text-[10px] text-muted mt-3">
              Topic {tipIndex + 1} of {EDUCATIONAL_TOPICS.length} · Informational only
            </p>
          </section>
        </div>

        <MedicalDisclaimer />
      </div>
    </div>
  );
}
