import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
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
import { useOnboardingStore } from '@/lib/store';

/** Gate at `/`: send first-time visitors to onboarding, returning users to landing. */
function RootRoute() {
  const onboarded = useOnboardingStore((s) => s.onboarded);
  return onboarded ? <LandingPage /> : <Navigate to="/onboarding" replace />;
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
        <Route path="/translate/immersive" element={<TranslatorImmersivePage />} />

        {/* Pages wrapped in the standard app chrome */}
        <Route element={<AppShell />}>
          <Route path="/translate" element={<TranslatorPage />} />
          <Route path="/dictionary" element={<DictionaryPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
