import { Suspense, lazy, useState } from "react";
import { Routes, Route } from "react-router-dom";
import BottomNav from "./components/BottomNav.jsx";
import Sidebar from "./components/Sidebar.jsx";
import AuthModal from "./components/AuthModal.jsx";

const Home = lazy(() => import("./pages/Home.jsx"));
const SymptomCheckerLocal = lazy(() => import("./pages/SymptomCheckerLocal.jsx"));
const MLSymptomPredictor = lazy(() => import("./pages/MLSymptomPredictor.jsx"));
const GenderHealthML = lazy(() => import("./pages/GenderHealthML.jsx"));
const ReportScanner = lazy(() => import("./pages/ReportScanner.jsx"));
const ReportSummary = lazy(() => import("./pages/ReportSummary.jsx"));
const InjuryAnalyzer = lazy(() => import("./pages/InjuryAnalyzer.jsx"));
const Encyclopedia = lazy(() => import("./pages/Encyclopedia.jsx"));
const History = lazy(() => import("./pages/History.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const DoctorConsult = lazy(() => import("./pages/DoctorConsult.jsx"));
const FeedbackHub = lazy(() => import("./pages/FeedbackHub.jsx"));

function RouteFallback() {
  return (
    <div className="px-6 py-10 space-y-4">
      <div className="skeleton animate-shimmer h-8 w-56 rounded-xl" />
      <div className="skeleton animate-shimmer h-36 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-4">
        <div className="skeleton animate-shimmer h-28 rounded-2xl" />
        <div className="skeleton animate-shimmer h-28 rounded-2xl" />
      </div>
    </div>
  );
}

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-base flex">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 pb-24 md:pb-10">
        <div className="max-w-md md:max-w-4xl lg:max-w-6xl mx-auto">
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home onOpenAuth={() => setAuthModalOpen(true)} />} />
              <Route path="/ai-checker" element={<SymptomCheckerLocal />} />
              <Route path="/ml-checker" element={<MLSymptomPredictor />} />
              <Route path="/risk-analyzer" element={<MLSymptomPredictor />} />
              <Route path="/gender-health" element={<GenderHealthML />} />
              <Route path="/consult" element={<DoctorConsult onOpenAuth={() => setAuthModalOpen(true)} />} />
              <Route path="/reports" element={<ReportScanner onOpenAuth={() => setAuthModalOpen(true)} />} />
              <Route path="/reports/result" element={<ReportSummary />} />
              <Route path="/injury" element={<InjuryAnalyzer />} />
              <Route path="/encyclopedia" element={<Encyclopedia />} />
              <Route path="/history" element={<History onOpenAuth={() => setAuthModalOpen(true)} />} />
              <Route path="/feedback" element={<FeedbackHub />} />
              <Route path="/profile" element={<Profile onOpenAuth={() => setAuthModalOpen(true)} />} />
            </Routes>
          </Suspense>
        </div>
      </div>

      <BottomNav onOpenMenu={() => setMobileMenuOpen(true)} />
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}
