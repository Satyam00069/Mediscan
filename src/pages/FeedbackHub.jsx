import { useState } from "react";
import { MessageSquareHeart, Stethoscope } from "lucide-react";
import TopBar from "../components/TopBar.jsx";
import WebsiteFeedbackPanel from "../components/WebsiteFeedback.jsx";
import DoctorFeedbackPanel from "../components/DoctorFeedback.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function FeedbackHub() {
  const { t } = useLanguage();
  const [tab, setTab] = useState("website");

  return (
    <div className="page-enter">
      <TopBar showBack title={t("feedback")} />
      <div className="px-5 md:px-8 lg:px-10 pb-8 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-ink">Feedback & Quality Dashboard</h2>
          <p className="text-xs sm:text-sm text-muted mt-0.5">
            Share feedback on platform experience, symptom accuracy, or submit verified doctor
            contact feedback.
          </p>
        </div>

        <div className="flex gap-2 p-1 rounded-xl bg-panel border border-border max-w-md">
          <button
            type="button"
            onClick={() => setTab("website")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              tab === "website" ? "bg-primary text-white" : "text-muted hover:text-ink"
            }`}
          >
            <MessageSquareHeart size={14} /> Website & Symptom Accuracy
          </button>
          <button
            type="button"
            onClick={() => setTab("doctor")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
              tab === "doctor" ? "bg-primary text-white" : "text-muted hover:text-ink"
            }`}
          >
            <Stethoscope size={14} /> Doctor Feedback
          </button>
        </div>

        {tab === "website" ? <WebsiteFeedbackPanel /> : <DoctorFeedbackPanel />}
      </div>
    </div>
  );
}
