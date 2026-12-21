import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { StoreProvider } from '@/lib/store';
import { AppShell } from '@/components/layout';
import SplashPage from '@/pages/splash';
import Dashboard from '@/pages/dashboard';
import Rights from '@/pages/rights';
import RightDetail from '@/pages/right-detail';
import Deadlines from '@/pages/deadlines';
import Documents from '@/pages/documents';
import Reports from '@/pages/reports';
import SettingsPage from '@/pages/settings';
import AboutPage from '@/pages/about';

const queryClient = new QueryClient();

function Router() {
  const [location] = useLocation();
  if (location === '/') {
    return (
      <RoutedErrorBoundary>
        <SplashPage />
      </RoutedErrorBoundary>
    );
  }
  return (
    <AppShell>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/rights" component={Rights} />
          <Route path="/rights/:id" component={RightDetail} />
          <Route path="/deadlines" component={Deadlines} />
          <Route path="/documents" component={Documents} />
          <Route path="/reports" component={Reports} />
          <Route path="/settings" component={SettingsPage} />
          <Route path="/about" component={AboutPage} />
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
