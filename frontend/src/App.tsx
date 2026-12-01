import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { Toaster } from 'sonner';
import { PageLoadingState } from '@/components/shared/StateViews';
import { AuthProvider, useAuth, useRole } from '@/hooks/useAuth';
import { ThemeProvider } from '@/hooks/useTheme';
import { AppShell } from '@/layouts/AppShell';
import { ActivityPage } from '@/pages/ActivityPage';
import { ApprovalsPage } from '@/pages/ApprovalsPage';
import { CalendarPage } from '@/pages/CalendarPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DesignTasksPage } from '@/pages/DesignTasksPage';
import { EventDetailPage } from '@/pages/EventDetailPage';
import { EventsPage } from '@/pages/EventsPage';
import { LoginPage } from '@/pages/LoginPage';
import { MediaHandoffPage } from '@/pages/MediaHandoffPage';
import { NotificationsPage } from '@/pages/NotificationsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { TeamManagementPage } from '@/pages/TeamManagementPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function RoleGuard({ path, children }: { path: string; children: React.ReactNode }) {
  const { canAccessPath } = useRole();
  if (!canAccessPath(path)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen p-6 max-w-6xl mx-auto">
        <PageLoadingState cards={4} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route
          path="/tasks"
          element={
            <RoleGuard path="/tasks">
              <DesignTasksPage />
            </RoleGuard>
          }
        />
        <Route
          path="/approvals"
          element={
            <RoleGuard path="/approvals">
              <ApprovalsPage />
            </RoleGuard>
          }
        />
        <Route
          path="/media"
          element={
            <RoleGuard path="/media">
              <MediaHandoffPage />
            </RoleGuard>
          }
        />
        <Route
          path="/activity"
          element={
            <RoleGuard path="/activity">
              <ActivityPage />
            </RoleGuard>
          }
        />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route
          path="/team"
          element={
            <RoleGuard path="/team">
              <TeamManagementPage />
            </RoleGuard>
          }
        />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <MotionConfig reducedMotion="user">
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
            <Toaster position="bottom-right" richColors closeButton />
          </MotionConfig>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
