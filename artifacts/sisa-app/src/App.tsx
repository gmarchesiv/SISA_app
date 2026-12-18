import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  Redirect,
  Route,
  Router as WouterRouter,
  Switch,
  useLocation,
} from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { PadronRecordsProvider } from '@/components/sections/PadronRecordsContext';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Login} />
        <Route path="/sign-in/*?">{() => <Redirect to="/" />}</Route>
        <Route path="/sign-up/*?">{() => <Redirect to="/" />}</Route>
        <Route path="/inicio">{() => <Home />}</Route>
        <Route path="/inicio/administracion">
          {() => <Home initialSection="administracion" />}
        </Route>
        <Route path="/inicio/padron">
          {() => <Home initialSection="padron" />}
        </Route>
        <Route path="/inicio/detecta">
          {() => <Home initialSection="detecta" />}
        </Route>
        <Route path="/inicio/detecta/anemia">
          {() => (
            <Home
              initialSection="detecta"
              initialDetectaSubSection="anemia"
            />
          )}
        </Route>
        <Route path="/inicio/gestiona">
          {() => <Home initialSection="gestiona" />}
        </Route>
        <Route path="/inicio/acompana">
          {() => <Home initialSection="acompana" />}
        </Route>
        <Route path="/inicio/alertas">
          {() => <Home initialSection="alertas" />}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <PadronRecordsProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
        </PadronRecordsProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
