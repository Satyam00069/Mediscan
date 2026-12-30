import { Home, History, Stethoscope, BadgePlus, Menu } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function BottomNav({ onOpenMenu }) {
  const { t } = useLanguage();
  const tabs = [
    { to: "/", label: t("home"), icon: Home },
    { to: "/ai-checker", label: t("checker"), icon: Stethoscope },
    { to: "/consult", label: t("doctors"), icon: BadgePlus },
    { to: "/history", label: t("history"), icon: History },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 md:hidden glass-panel border-t border-border flex justify-around py-2 z-20">
      {tabs.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[10px] font-medium px-2 py-0.5 ${
              isActive ? "text-primary font-bold" : "text-muted"
            }`
          }
        >
          <Icon size={19} />
          {label}
        </NavLink>
      ))}
      <button
        type="button"
        onClick={onOpenMenu}
        className="flex flex-col items-center gap-1 text-[10px] font-medium px-2 py-0.5 text-muted hover:text-ink"
      >
        <Menu size={19} />
        More
      </button>
    </nav>
  );
}
