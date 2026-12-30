import { useState } from "react";
import {
  Home,
  FileText,
  Activity,
  BookOpen,
  History,
  Stethoscope,
  User,
  Heart,
  BrainCircuit,
  BadgePlus,
  Users,
  MessageSquareHeart,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function Sidebar({ mobileOpen = false, onCloseMobile }) {
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

  const tabs = [
    { to: "/", label: t("dashboard"), icon: Home },
    { to: "/ai-checker", label: t("symptomChecker"), icon: Stethoscope },
    { to: "/ml-checker", label: t("mlPredictor"), icon: BrainCircuit },
    { to: "/gender-health", label: t("genderHealth"), icon: Users },
    { to: "/injury", label: t("injury"), icon: Activity },
    { to: "/reports", label: t("reports"), icon: FileText },
    { to: "/consult", label: t("doctorConsult"), icon: BadgePlus, badge: t("free") },
    { to: "/encyclopedia", label: t("encyclopedia"), icon: BookOpen },
    { to: "/history", label: t("history"), icon: History },
    { to: "/feedback", label: t("feedback"), icon: MessageSquareHeart },
    { to: "/profile", label: t("profile"), icon: User },
  ];

  const navContent = (isCompact) => (
    <>
      <div className={`mb-5 flex items-center ${isCompact ? "justify-center" : "justify-between px-2"}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center shrink-0 shadow-sm">
            <Heart size={18} className="text-white" fill="white" />
          </div>
          {!isCompact && (
            <div className="min-w-0">
              <h1 className="text-base font-extrabold leading-tight text-ink truncate">
                {t("appName")} <span className="text-accent">AI</span>
              </h1>
              <p className="text-[10px] text-muted -mt-0.5 truncate">{t("companion")}</p>
            </div>
          )}
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-muted hover:text-ink hover:bg-panel2"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {!isCompact && (
        <div className="mx-1 mb-4 rounded-xl bg-gradient-to-br from-teal-50 to-sky-50 border border-teal-200/70 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
            {t("freeThisWeek")}
          </p>
          <p className="text-xs font-semibold text-ink mt-0.5">{t("doctorConsultsFree")}</p>
          <Link
            to="/consult"
            onClick={onCloseMobile}
            className="mt-1.5 inline-flex text-[11px] font-bold text-primary hover:underline"
          >
            {t("bookNow")}
          </Link>
        </div>
      )}

      <nav className="flex flex-col gap-1 flex-1">
        {tabs.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={onCloseMobile}
            title={isCompact ? label : undefined}
            className={({ isActive }) =>
              `flex items-center ${isCompact ? "justify-center px-2" : "gap-3 px-3.5"} py-2.5 rounded-xl text-sm transition-all ${
                isActive
                  ? "bg-gradient-to-r from-primary to-accent text-white font-semibold shadow-md shadow-accent/20"
                  : "text-muted hover:bg-panel2 hover:text-ink"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className="shrink-0" />
                {!isCompact && <span className="flex-1 truncate">{label}</span>}
                {!isCompact && badge && (
                  <span
                    className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md ${
                      isActive ? "bg-white/25 text-white" : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="hidden md:flex items-center justify-center gap-1.5 mt-4 py-2 px-3 rounded-xl border border-border bg-panel2/60 text-xs font-semibold text-muted hover:text-ink transition"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        {!collapsed && <span>Collapse</span>}
      </button>
    </>
  );

  return (
    <>
      {/* Desktop / Tablet expandable sidebar */}
      <aside
        className={`hidden md:flex md:flex-col shrink-0 min-h-screen bg-panel/95 backdrop-blur border-r border-border py-5 sticky top-0 transition-all duration-200 ${
          collapsed ? "w-20 px-2.5" : "w-64 px-4"
        }`}
      >
        {navContent(collapsed)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside className="relative z-10 w-72 max-w-[85vw] min-h-screen bg-panel border-r border-border px-4 py-5 flex flex-col shadow-float animate-fade-slide-up">
            {navContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
