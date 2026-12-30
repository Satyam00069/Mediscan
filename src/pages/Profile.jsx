import { useEffect, useState } from "react";
import {
  User,
  Save,
  Droplet,
  Ruler,
  Scale,
  Calendar,
  Users,
  ShieldCheck,
  LogIn,
  LogOut,
  Trash2,
} from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { getProfile, saveProfile } from "../utils/profile.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const FIELD_ROWS = [
  { key: "name", label: "Full Name", type: "text", placeholder: "Your name" },
  { key: "email", label: "Email", type: "email", placeholder: "you@example.com", readOnlyWhenAuth: true },
  { key: "phone", label: "Phone", type: "tel", placeholder: "+91 98765 43210" },
];

const HEALTH_ROWS = [
  { key: "bloodGroup", label: "Blood Group", icon: Droplet, placeholder: "e.g. O+" },
  { key: "height", label: "Height (cm)", icon: Ruler, placeholder: "e.g. 175" },
  { key: "weight", label: "Weight (kg)", icon: Scale, placeholder: "e.g. 68" },
  { key: "dob", label: "Date of Birth", icon: Calendar, type: "date" },
];

export default function Profile({ onOpenAuth }) {
  const { user, isAuthenticated, updateProfile, logout, deleteAccount } = useAuth();
  const { t } = useLanguage();
  const [profile, setProfile] = useState(getProfile);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [error, setError] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        bloodGroup: user.blood_group || "",
        height: user.height || "",
        weight: user.weight || "",
        dob: user.dob || "",
        gender: user.gender || "",
      });
    }
  }, [user]);

  const update = (key, value) => setProfile((p) => ({ ...p, [key]: value }));

  const handleSave = async () => {
    setError(null);
    if (!profile.name.trim()) {
      setError("Full name is required.");
      return;
    }
    saveProfile(profile);
    if (isAuthenticated) {
      setSaving(true);
      try {
        await updateProfile({
          name: profile.name.trim(),
          phone: profile.phone,
          blood_group: profile.bloodGroup,
          height: profile.height,
          weight: profile.weight,
          dob: profile.dob,
          gender: profile.gender,
        });
      } catch (e) {
        setError(e.response?.data?.detail || "Could not save profile to server.");
        setSaving(false);
        return;
      }
      setSaving(false);
    }
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await deleteAccount();
      setConfirmDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  const initials =
    profile.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "?";

  return (
    <div className="page-enter">
      <TopBar showBack title={t("profile")} />
      <div className="px-5 md:px-8 lg:px-10 pb-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-ink">{t("userProfile")}</h2>
            <p className="text-muted text-xs sm:text-sm mt-0.5">
              {isAuthenticated
                ? "Synced privately to your authenticated MediScan account."
                : "Currently stored locally on this device. Sign in to sync securely across sessions."}
            </p>
          </div>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-full border border-border bg-panel hover:bg-panel2 text-ink"
            >
              <LogOut size={14} /> Sign Out
            </button>
          ) : (
            <button type="button" onClick={onOpenAuth} className="btn-primary text-xs">
              <LogIn size={14} /> Sign In / Register
            </button>
          )}
        </div>

        {user?.stats && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              { label: "Total Analyses", val: user.stats.total_analyses },
              { label: "Symptoms", val: user.stats.symptom_checks },
              { label: "Reports", val: user.stats.reports_scanned },
              { label: "Injuries", val: user.stats.injury_analyses },
              { label: "Bookings", val: user.stats.consultations },
            ].map((s) => (
              <div key={s.label} className="card-surface p-3">
                <p className="text-[10px] text-muted">{s.label}</p>
                <p className="text-lg font-extrabold text-primary">{s.val}</p>
              </div>
            ))}
          </div>
        )}

        <div className="lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start">
          <div className="card-surface p-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xl font-bold shrink-0">
                {profile.name ? initials : <User size={24} />}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-ink truncate">{profile.name || "Add your name"}</p>
                <p className="text-xs text-muted truncate">{profile.email || "No email set"}</p>
              </div>
            </div>

            <div className="space-y-4 mt-5">
              {FIELD_ROWS.map(({ key, label, type, placeholder, readOnlyWhenAuth }) => (
                <div key={key}>
                  <label className="text-xs text-muted">{label}</label>
                  <input
                    type={type}
                    value={profile[key]}
                    disabled={isAuthenticated && readOnlyWhenAuth}
                    onChange={(e) => update(key, e.target.value)}
                    placeholder={placeholder}
                    className="input-field mt-1 disabled:opacity-70"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-5 mt-4 lg:mt-0">
            <p className="font-bold text-ink mb-4">Voluntary Health Summary</p>
            <div className="space-y-4">
              {HEALTH_ROWS.map(({ key, label, icon: Icon, type = "text", placeholder }) => (
                <div key={key} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-panel2 flex items-center justify-center shrink-0">
                    <Icon size={15} className="text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <label className="text-[11px] text-muted">{label}</label>
                    <input
                      type={type}
                      value={profile[key]}
                      onChange={(e) => update(key, e.target.value)}
                      placeholder={placeholder}
                      className="w-full bg-transparent border-b border-border px-0 py-1 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted"
                    />
                  </div>
                </div>
              ))}

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-panel2 flex items-center justify-center shrink-0 mt-1">
                  <Users size={15} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-[11px] text-muted">Gender (optional)</label>
                  <select
                    value={profile.gender || ""}
                    onChange={(e) => update("gender", e.target.value)}
                    className="input-field mt-1"
                  >
                    <option value="">Select…</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  <p className="text-[10px] text-muted mt-1.5 leading-relaxed">
                    Used only to display male/female-specific notes from the knowledge base.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="btn-primary px-8 py-3 text-sm"
          >
            <Save size={16} />
            {saving ? t("saving") : savedFlash ? "Saved!" : t("saveProfile")}
          </button>

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-4 py-3 rounded-full hover:bg-rose-100 transition"
            >
              <Trash2 size={14} /> Delete Account & Data
            </button>
          )}
        </div>

        <div className="card-surface p-4 flex items-start gap-3 text-xs text-muted">
          <ShieldCheck size={16} className="text-secondary shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <p className="font-bold text-ink">Data Storage & Privacy Notice</p>
            <p className="mt-0.5">
              Uploaded injury photos and report scans are processed in memory and are not stored on
              public URLs. When signed in, only structured analysis summaries, profile details, and
              consultation bookings are saved under your account, and you may delete any record or
              your entire account at any time.
            </p>
          </div>
        </div>

        <ConfirmDialog
          open={confirmDeleteOpen}
          danger
          loading={deleting}
          title="Delete account and medical history?"
          message="This permanently removes your account and all saved analysis history records."
          confirmLabel="Delete Account"
          onConfirm={handleDeleteAccount}
          onCancel={() => setConfirmDeleteOpen(false)}
        />
      </div>
    </div>
  );
}
