import { Outlet } from 'react-router-dom';
import { AppHeader } from '@/components/layout/AppHeader';
import { MobileTabBar } from '@/components/layout/MobileTabBar';

/**
 * Standard chrome for "inside-app" pages: Translator, Dictionary, History,
 * About, Settings. Landing + Onboarding render their own header and do NOT
 * mount AppShell.
 */
export function AppShell() {
  return (
    <div className="flex flex-col min-h-screen bg-bg-base">
      <AppHeader />
      {/* pb on mobile clears the fixed MobileTabBar; removed at lg where the bar is hidden. */}
      <main className="flex-1 flex flex-col pb-[72px] lg:pb-0">
        <Outlet />
      </main>
      <MobileTabBar />
    </div>
  );
}

export default AppShell;
