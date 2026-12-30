import { useState } from "react";
import { Lock, Mail, User, X, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthModal({ open, onClose, initialMode = "login" }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "register") {
        await register({ name, email, password, gender: gender || undefined });
      } else {
        await login({ email, password });
      }
      onClose?.();
    } catch (err) {
      const detail = err.response?.data?.detail;
      let msg;
      if (Array.isArray(detail)) {
        msg = detail.map((d) => d?.msg || JSON.stringify(d)).join("; ");
      } else if (typeof detail === "string" && detail.trim()) {
        msg = detail;
      } else if (err.response?.status >= 500 && !detail) {
        msg = "Backend API is not responding on port 8000. Please start the backend server (uvicorn app.main:app --port 8000).";
      } else {
        msg = err.message || "Authentication failed.";
      }
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-border shadow-float p-6 animate-fade-slide-up">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary text-white flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-ink">
                {mode === "login" ? "Sign in to MediScan AI" : "Create MediScan Account"}
              </h3>
              <p className="text-[11px] text-muted">
                Protects your personal medical history, report comparisons & bookings
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-muted hover:text-ink p-1 rounded-lg"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-1.5 mt-4 p-1 rounded-xl bg-panel2 border border-border">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
              mode === "login" ? "bg-white text-primary shadow-sm" : "text-muted"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
              mode === "register" ? "bg-white text-primary shadow-sm" : "text-muted"
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3 mt-4">
          {mode === "register" && (
            <div>
              <label className="text-[11px] font-semibold text-muted flex items-center gap-1">
                <User size={12} /> Full Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="input-field mt-1"
              />
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold text-muted flex items-center gap-1">
              <Mail size={12} /> Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field mt-1"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted flex items-center gap-1">
              <Lock size={12} /> Password {mode === "register" ? "(min 8 characters)" : ""}
            </label>
            <input
              required
              type="password"
              minLength={mode === "register" ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field mt-1"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="text-[11px] font-semibold text-muted">
                Gender (optional — used for gender-aware ML notes)
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="input-field mt-1"
              >
                <option value="">Prefer not to specify</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          )}

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} className="w-full btn-primary py-2.5 text-sm">
            {submitting
              ? "Please wait…"
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
