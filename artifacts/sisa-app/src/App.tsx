import { useEffect, useRef, type ReactNode } from 'react';
import {
  ClerkProvider,
  Show,
  SignIn,
  SignUp,
  useClerk,
  useUser,
} from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { LogOut, ShieldAlert } from 'lucide-react';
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

// REQUIRED — copy verbatim. Resolves the key from window.location.hostname so the
// same build serves multiple Clerk custom domains.
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

// REQUIRED — copy verbatim. Empty in dev (Clerk hits dev FAPI directly), auto-set
// in prod.
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || '/'
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY in .env file');
}

const queryClient = new QueryClient();

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: 'clerk',
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: '#000077',
    colorForeground: '#000077',
    colorMutedForeground: '#4D4D51',
    colorDanger: '#DC2626',
    colorBackground: '#FFFFFF',
    colorInput: '#FFFFFF',
    colorInputForeground: '#000077',
    colorNeutral: '#000077',
    fontFamily: "'Poppins', 'Open Sans', sans-serif",
    borderRadius: '0.5rem',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox:
      'bg-white rounded-2xl w-[440px] max-w-full overflow-hidden border border-[#000077]/12 shadow-[0_12px_40px_-16px_rgba(0,0,119,0.14)]',
    card: '!shadow-none !border-0 !bg-transparent !rounded-none',
    footer: '!shadow-none !border-0 !bg-transparent !rounded-none',
    headerTitle: 'text-[#000077] font-bold',
    headerSubtitle: 'text-[#4D4D51]',
    socialButtonsBlockButtonText: 'text-[#000077] font-medium',
    formFieldLabel: 'text-[#000077] font-semibold',
    footerActionLink: 'text-[#1367FF] font-semibold hover:text-[#000077]',
    footerActionText: 'text-[#4D4D51]',
    dividerText: 'text-[#4D4D51]',
    identityPreviewEditButton: 'text-[#1367FF]',
    formFieldSuccessText: 'text-emerald-700',
    alertText: 'text-[#000077]',
    logoBox: 'justify-center',
    logoImage: 'h-10 w-auto',
    socialButtonsRoot: 'hidden',
    socialButtons: 'hidden',
    socialButtonsBlockButton: 'hidden',
    dividerRow: 'hidden',
    formButtonPrimary:
      'bg-[#000077] hover:bg-[#1367FF] text-white font-semibold shadow-sm',
    formFieldInput:
      'border border-[#4D4D51]/25 bg-white text-[#000077] focus:border-[#1367FF]',
    footerAction: 'text-sm',
    dividerLine: 'bg-[#000077]/12',
    alert: 'border border-[#FC7000]/30 bg-[#FC7000]/8',
    otpCodeFieldInput: 'border border-[#4D4D51]/25 text-[#000077]',
    formFieldRow: 'gap-2',
    main: 'gap-4',
  },
};

interface SisaPrincipalResponse {
  id: number;
  nombre: string;
  apellido: string;
  cargo: string;
  idCliente: number;
  idRol: number;
  rol: string;
  permissionIds: number[];
}

function AuthPageShell({ children }: { children: ReactNode }) {
  const logoSrc = `${import.meta.env.BASE_URL}logo-sistemas-analiticos.png`;
  return (
    <div className="min-h-screen w-full bg-white flex flex-col">
      <div className="w-full h-1.5 flex shrink-0" aria-hidden="true">
        <div className="bg-[#000077] flex-[65]" />
        <div className="bg-[#1367FF] flex-[18]" />
        <div className="bg-[#06CCCC] flex-[10]" />
        <div className="bg-[#FC7000] flex-[7]" />
      </div>
      <header className="w-full px-6 sm:px-10 md:px-14 pt-6 pb-2 flex items-center justify-between">
        <span className="text-lg font-bold tracking-tight text-[#000077]">
          SISA Salud
        </span>
        <img
          src={logoSrc}
          alt="Sistemas Analíticos"
          className="h-9 sm:h-11 w-auto object-contain select-none"
        />
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        {children}
      </main>
    </div>
  );
}

function SignInPage() {
  return (
    <AuthPageShell>
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
      />
    </AuthPageShell>
  );
}

function SignUpPage() {
  return (
    <AuthPageShell>
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
      />
    </AuthPageShell>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/inicio" />
      </Show>
      <Show when="signed-out">
        <Login />
      </Show>
    </>
  );
}

function SisaAuthorizedShell({ children }: { children: ReactNode }) {
  const { signOut } = useClerk();
  const { user } = useUser();

  const meQuery = useQuery<SisaPrincipalResponse>({
    queryKey: ['sisa-me', user?.id ?? null],
    retry: false,
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.BASE_URL}api/me`, {
        credentials: 'include',
      });
      if (!response.ok) {
        let message = 'No se pudo verificar su acceso a SISA Salud.';
        try {
          const payload = (await response.json()) as { error?: string };
          if (payload?.error) message = payload.error;
        } catch {
          // ignore non-JSON body
        }
        throw new Error(message);
      }
      return (await response.json()) as SisaPrincipalResponse;
    },
  });

  if (meQuery.isLoading) {
    return (
      <div className="min-h-screen w-full bg-white flex items-center justify-center px-6">
        <div className="text-center space-y-2">
          <p className="text-base font-semibold text-[#000077]">
            Verificando permisos de SISA Salud...
          </p>
          <p className="text-sm text-[#4D4D51]">
            Conectando con su perfil de responsable.
          </p>
        </div>
      </div>
    );
  }

  if (meQuery.isError) {
    return (
      <AuthPageShell>
        <section className="w-full max-w-md rounded-2xl border border-[#000077]/15 bg-white p-8 shadow-sm space-y-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FC7000]/12 text-[#FC7000]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-lg font-bold text-[#000077]">
              Acceso no autorizado
            </h1>
            <p className="text-sm text-[#4D4D51] leading-relaxed">
              {meQuery.error.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void signOut({ redirectUrl: basePath || '/' })}
            className="w-full h-11 rounded-lg bg-[#000077] hover:bg-[#1367FF] text-white text-sm font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </section>
      </AuthPageShell>
    );
  }

  return <PadronRecordsProvider>{children}</PadronRecordsProvider>;
}

function ProtectedPortal({ children }: { children: ReactNode }) {
  return (
    <>
      <Show when="signed-in">
        <SisaAuthorizedShell>{children}</SisaAuthorizedShell>
      </Show>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
    </>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: 'Iniciar sesión en SISA Salud',
            subtitle: 'Use su correo corporativo o autorizado para continuar',
          },
        },
        signUp: {
          start: {
            title: 'Activar cuenta en SISA Salud',
            subtitle: 'Regístrese con el correo asignado por su administrador',
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <RoutedErrorBoundary>
            <Switch>
              <Route path="/" component={HomeRedirect} />
              <Route path="/sign-in/*?" component={SignInPage} />
              <Route path="/sign-up/*?" component={SignUpPage} />
              <Route path="/inicio">
                {() => (
                  <ProtectedPortal>
                    <Home />
                  </ProtectedPortal>
                )}
              </Route>
              <Route path="/inicio/administracion">
                {() => (
                  <ProtectedPortal>
                    <Home initialSection="administracion" />
                  </ProtectedPortal>
                )}
              </Route>
              <Route path="/inicio/padron">
                {() => (
                  <ProtectedPortal>
                    <Home initialSection="padron" />
                  </ProtectedPortal>
                )}
              </Route>
              <Route path="/inicio/detecta">
                {() => (
                  <ProtectedPortal>
                    <Home initialSection="detecta" />
                  </ProtectedPortal>
                )}
              </Route>
              <Route path="/inicio/detecta/anemia">
                {() => (
                  <ProtectedPortal>
                    <Home
                      initialSection="detecta"
                      initialDetectaSubSection="anemia"
                    />
                  </ProtectedPortal>
                )}
              </Route>
              <Route path="/inicio/gestiona">
                {() => (
                  <ProtectedPortal>
                    <Home initialSection="gestiona" />
                  </ProtectedPortal>
                )}
              </Route>
              <Route path="/inicio/acompana">
                {() => (
                  <ProtectedPortal>
                    <Home initialSection="acompana" />
                  </ProtectedPortal>
                )}
              </Route>
              <Route path="/inicio/alertas">
                {() => (
                  <ProtectedPortal>
                    <Home initialSection="alertas" />
                  </ProtectedPortal>
                )}
              </Route>
              <Route component={NotFound} />
            </Switch>
          </RoutedErrorBoundary>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
