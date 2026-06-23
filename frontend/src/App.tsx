import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import AppShell from '@/components/layout/AppShell';
import LandingPage from '@/pages/Landing';
import OnboardingFlow from '@/pages/Onboarding';
import AuthPage from '@/pages/Auth';
import TranslatorPage from '@/pages/Translator';
import TranslatorImmersivePage from '@/pages/TranslatorImmersive';
import DictionaryPage from '@/pages/Dictionary';
import HistoryPage from '@/pages/History';
import AboutPage from '@/pages/About';
import SettingsPage from '@/pages/Settings';
import { useOnboardingStore, useAuthStore } from '@/lib/store';

/** Gate at `/`: send first-time visitors to onboarding, returning users to landing. */
function RootRoute() {
  const onboarded = useOnboardingStore((s) => s.onboarded);
  return onboarded ? <LandingPage /> : <Navigate to="/onboarding" replace />;
}

/** Gate protected app routes: redirect to /login when there is no auth token. */
function ProtectedRoute() {
  const token = useAuthStore((s) => s.token);
  return token ? <Outlet /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pages that render their own header (no AppShell) */}
        <Route path="/" element={<RootRoute />} />
        <Route path="/onboarding" element={<OnboardingFlow />} />
        <Route path="/login" element={<AuthPage mode="signin" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        {/* Protected: require a logged-in session (auth token) to reach the app. */}
        <Route element={<ProtectedRoute />}>
          <Route path="/translate/immersive" element={<TranslatorImmersivePage />} />
          <Route element={<AppShell />}>
            <Route path="/translate" element={<TranslatorPage />} />
            <Route path="/dictionary" element={<DictionaryPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Public page in the standard app chrome */}
        <Route element={<AppShell />}>
          <Route path="/about" element={<AboutPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
