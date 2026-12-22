import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Redirect, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { StoreProvider } from '@/lib/store';
import { AppShell } from '@/components/layout';
import LandingPage from '@/pages/landing';
import Dashboard from '@/pages/dashboard';
import Rights from '@/pages/rights';
import RightDetail from '@/pages/right-detail';
import Deadlines from '@/pages/deadlines';
import Documents from '@/pages/documents';
import Reports from '@/pages/reports';
import SettingsPage from '@/pages/settings';
import AboutPage from '@/pages/about';

const queryClient = new QueryClient();

function RedirectRightDetail({ params }: { params: { id: string } }) {
  return <Redirect to={`/app/rights/${params.id}`} />;
}

function Router() {
  const [location] = useLocation();
  if (location === '/') {
    return (
      <RoutedErrorBoundary>
        <LandingPage />
      </RoutedErrorBoundary>
    );
  }
  return (
    <AppShell>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/app" component={Dashboard} />
          <Route path="/app/rights" component={Rights} />
          <Route path="/app/rights/:id" component={RightDetail} />
          <Route path="/app/deadlines" component={Deadlines} />
          <Route path="/app/documents" component={Documents} />
          <Route path="/app/reports" component={Reports} />
          <Route path="/app/settings" component={SettingsPage} />
          <Route path="/app/about" component={AboutPage} />
          {/* مسارات توافق للروابط القديمة المحفوظة في localStorage */}
          <Route path="/dashboard">{() => <Redirect to="/app" />}</Route>
          <Route path="/rights">{() => <Redirect to="/app/rights" />}</Route>
          <Route path="/rights/:id" component={RedirectRightDetail} />
          <Route path="/deadlines">{() => <Redirect to="/app/deadlines" />}</Route>
          <Route path="/documents">{() => <Redirect to="/app/documents" />}</Route>
          <Route path="/reports">{() => <Redirect to="/app/reports" />}</Route>
          <Route path="/settings">{() => <Redirect to="/app/settings" />}</Route>
          <Route path="/about">{() => <Redirect to="/app/about" />}</Route>
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </AppShell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <StoreProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </StoreProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
