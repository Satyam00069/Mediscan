import { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronLeft,
  User,
  X,
  CheckCheck,
  Trash2,
  ExternalLink,
  LogIn,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getProfile } from "../utils/profile.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import LanguageToggle from "./LanguageToggle.jsx";
import AuthModal from "./AuthModal.jsx";
import {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  clearNotifications,
  dismissNotification,
  ensureWelcomeNotification,
} from "../utils/notifications.js";

function timeAgo(ts, t) {
  if (!ts) return "";
  const sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (sec < 45) return t("justNow");
  if (sec < 3600) return `${Math.floor(sec / 60)}m`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h`;
  return `${Math.floor(sec / 86400)}d`;
}

export default function TopBar({ showBack = false, title }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();
  const profile = getProfile();
  const displayName = user?.name || profile.name || "";

  const panelRef = useRef(null);
  const profileMenuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [items, setItems] = useState(() => getNotifications());
  const [unread, setUnread] = useState(() => getUnreadCount());

  const initials =
    displayName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "";

  const refresh = () => {
    setItems(getNotifications());
    setUnread(getUnreadCount());
  };

  useEffect(() => {
    ensureWelcomeNotification(t);
    refresh();
    const onNotif = () => refresh();
    window.addEventListener("mediscan:notifications", onNotif);
    window.addEventListener("storage", onNotif);
    return () => {
      window.removeEventListener("mediscan:notifications", onNotif);
      window.removeEventListener("storage", onNotif);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open && !profileMenuOpen) return;
    const onDoc = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) setProfileMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, profileMenuOpen]);

  const openItem = (n) => {
    markNotificationRead(n.id);
    refresh();
    if (n.href) {
      setOpen(false);
      navigate(n.href);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 glass-panel border-b border-border/70 px-5 md:px-8 lg:px-10 py-3.5 mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {showBack && (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-ink mr-1 p-1 rounded-lg hover:bg-panel2"
              aria-label={t("goBack")}
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <div className="md:hidden min-w-0">
            <h1 className="text-base font-extrabold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent truncate">
              {title || `${t("appName")} AI`}
            </h1>
            <p className="text-[10px] text-muted -mt-0.5 truncate">{t("appTagline")}</p>
          </div>
          <div className="hidden md:flex items-center gap-2 min-w-0">
            <h1 className="text-sm font-bold text-ink truncate">
              {title || "MediScan AI Healthcare Platform"}
            </h1>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
              Informational Support
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden sm:block">
            <LanguageToggle />
          </div>

          {/* Notifications */}
          <div className="relative" ref={panelRef}>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className={`relative p-2 rounded-xl border border-transparent hover:border-border hover:bg-panel2/80 text-ink/75 hover:text-primary transition ${
                open ? "bg-panel2 text-primary border-border" : ""
              }`}
              aria-label={t("notifications")}
              aria-expanded={open}
            >
              <Bell size={18} />
              {unread > 0 && (
                <span className="absolute top-1 right-1 min-w-[0.9rem] h-[0.9rem] px-0.5 bg-red-500 text-white text-[9px] font-bold rounded-full ring-2 ring-white flex items-center justify-center">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </button>

            {open && (
              <div className="absolute right-0 top-[calc(100%+0.5rem)] w-[min(21rem,calc(100vw-1.5rem))] rounded-xl2 bg-white border border-border shadow-float overflow-hidden z-50 animate-fade-slide-up">
                <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-border bg-panel2/60">
                  <p className="text-sm font-bold text-ink">{t("notifications")}</p>
                  <div className="flex items-center gap-1">
                    {items.length > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            markAllNotificationsRead();
                            refresh();
                          }}
                          className="text-[10px] font-bold text-accent2 px-1.5 py-1 rounded-lg hover:bg-white inline-flex items-center gap-1"
                          title={t("markAllRead")}
                        >
                          <CheckCheck size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            clearNotifications();
                            refresh();
                          }}
                          className="text-[10px] font-bold text-red-600 px-1.5 py-1 rounded-lg hover:bg-white"
                          title={t("clearAll")}
                        >
                          <Trash2 size={12} />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:bg-white hover:text-ink"
                      aria-label={t("close")}
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto">
                  {items.length === 0 ? (
                    <div className="p-5 text-center">
                      <p className="text-xs font-semibold text-muted">{t("noNotifications")}</p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-border">
                      {items.map((n) => (
                        <li key={n.id} className={`px-3 py-2.5 ${n.read ? "opacity-80" : "bg-sky-50/50"}`}>
                          <div className="flex gap-2">
                            <span
                              className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                                n.read ? "bg-slate-300" : "bg-red-500"
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-bold text-ink leading-snug">{n.title}</p>
                                <span className="text-[9px] font-semibold text-muted shrink-0">
                                  {timeAgo(n.createdAt, t)}
                                </span>
                              </div>
                              {n.body && <p className="text-[11px] text-muted mt-0.5 leading-relaxed">{n.body}</p>}
                              <div className="flex items-center gap-2 mt-1">
                                {n.href && (
                                  <button
                                    type="button"
                                    onClick={() => openItem(n)}
                                    className="text-[10px] font-bold text-accent2 inline-flex items-center gap-1 hover:underline"
                                  >
                                    <ExternalLink size={11} />
                                    {t("open")}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    dismissNotification(n.id);
                                    refresh();
                                  }}
                                  className="text-[10px] font-bold text-red-500 hover:underline ml-auto"
                                >
                                  {t("dismiss")}
                                </button>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile / Auth menu */}
          <div className="relative" ref={profileMenuRef}>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-panel border border-border hover:border-accent/50 transition"
                aria-label={t("profile")}
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                  {initials || <User size={13} />}
                </div>
                <span className="hidden md:inline text-xs font-semibold text-ink max-w-[110px] truncate">
                  {displayName}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-primary text-white hover:opacity-90 transition"
              >
                <LogIn size={13} />
                <span>Sign in</span>
              </button>
            )}

            {profileMenuOpen && isAuthenticated && (
              <div className="absolute right-0 top-[calc(100%+0.5rem)] w-56 rounded-xl2 bg-white border border-border shadow-float p-2 z-50 animate-fade-slide-up">
                <div className="px-2.5 py-2 border-b border-border mb-1">
                  <p className="text-xs font-bold text-ink truncate">{user?.name}</p>
                  <p className="text-[11px] text-muted truncate">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    navigate("/profile");
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-ink hover:bg-panel2"
                >
                  <ShieldCheck size={14} className="text-secondary" />
                  Profile & Privacy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <LogOut size={14} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
}
