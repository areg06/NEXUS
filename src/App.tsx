import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { useAuthStore } from "./store/useAuthStore";
import { useRoadmapStore } from "./store/useRoadmapStore";

// Pages
import LandingPage from "./pages/LandingPage";
import AboutPage from "./pages/AboutPage";
import TermsPage from "./pages/TermsPage";
import PrivacyPage from "./pages/PrivacyPage";
import RoadmapPreviewPage from "./pages/RoadmapPreviewPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import MapPage from "./pages/MapPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import NotFoundPage from "./pages/NotFoundPage";

// Auth
import { ProtectedRoute } from "./components/auth/ProtectedRoute";

export default function App() {
  const [isMobile, setIsMobile] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  
  const initialize = useAuthStore((s) => s.initialize);
  const loadProgressFromSupabase = useRoadmapStore((s) => s.loadProgressFromSupabase);

  // Global Initialization
  useEffect(() => {
    // Mobile Check
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);

    // Auth & Progress Sync
    initialize().then(() => {
      const currentUser = useAuthStore.getState().user;
      if (currentUser) {
        loadProgressFromSupabase().finally(() => setIsAuthLoading(false));
      } else {
        setIsAuthLoading(false);
      }
    });

    return () => window.removeEventListener("resize", checkMobile);
  }, [initialize, loadProgressFromSupabase]);

  if (isMobile) {
    return (
      <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#07070f", padding: "2rem", textAlign: "center" }}>
        <div style={{ fontSize: "2rem", marginBottom: "1rem", color: "#6366f1" }}>✦</div>
        <h1 style={{ color: "#f8fafc", fontSize: "1.25rem", margin: "0 0 0.5rem", fontFamily: "Space Grotesk, sans-serif" }}>Project Nexus</h1>
        <p style={{ color: "#94a3b8", fontSize: "0.9rem", lineHeight: 1.5 }}>
          Project Nexus is optimized for desktop.<br />Please open on a larger screen.
        </p>
      </div>
    );
  }

  // Global loading state while Supabase verifies session
  if (isAuthLoading) {
    return (
      <div className="bg-grain" style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#07070f" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div className="pulse-dot" style={{ width: 12, height: 12, background: "#6366f1", borderRadius: "50%" }} />
          <span style={{ color: "#64748b", fontWeight: 600, letterSpacing: "0.1em", fontFamily: "Space Grotesk, sans-serif" }}>NEXUS // VERIFYING</span>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 0.3; transform: scale(0.8); }
            50% { opacity: 1; transform: scale(1.1); }
          }
          .pulse-dot { animation: pulse 1.5s ease-in-out infinite; }
        `}</style>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/roadmap/:trackId" element={<RoadmapPreviewPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
