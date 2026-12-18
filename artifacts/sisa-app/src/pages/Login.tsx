import { useLocation } from 'wouter';
import { LogIn, ShieldCheck, UserPlus } from 'lucide-react';

export default function Login() {
  const [, setLocation] = useLocation();
  const logoSrc = `${import.meta.env.BASE_URL}logo-sistemas-analiticos.png`;

  return (
    <div className="min-h-screen w-full bg-white flex flex-col relative overflow-hidden">
      {/* Top corporate accent bar following Sistemas Analíticos palette weights */}
      <div className="w-full h-1.5 flex shrink-0" aria-hidden="true">
        <div className="bg-[#000077] flex-[65]" />
        <div className="bg-[#1367FF] flex-[18]" />
        <div className="bg-[#06CCCC] flex-[10]" />
        <div className="bg-[#FC7000] flex-[7]" />
      </div>

      {/* Header: welcome message top-left, logo top-right */}
      <header className="w-full px-6 sm:px-10 md:px-14 pt-6 sm:pt-8 pb-4 flex flex-col-reverse sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-[#000077] leading-snug">
            Bienvenido al aplicativo SISA Salud
          </h1>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-1 w-12 rounded-full bg-[#000077]" />
            <span className="h-1 w-3.5 rounded-full bg-[#FC7000]" />
            <span className="h-1 w-2 rounded-full bg-[#06CCCC]" />
          </div>
        </div>

        <div className="self-end sm:self-auto py-2 px-3">
          <img
            src={logoSrc}
            alt="Sistemas Analíticos"
            className="h-10 sm:h-12 md:h-14 w-auto object-contain select-none"
          />
        </div>
      </header>

      {/* Main centered access card */}
      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <section
          aria-label="Acceso al aplicativo SISA Salud"
          className="w-full max-w-md bg-white rounded-2xl border border-[#000077]/12 shadow-[0_12px_40px_-16px_rgba(0,0,119,0.14)] overflow-hidden"
        >
          <div className="h-1 w-full flex" aria-hidden="true">
            <div className="bg-[#000077] flex-[82]" />
            <div className="bg-[#FC7000] flex-[18]" />
          </div>

          <div className="p-8 sm:p-10 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#000077]/6 px-3 py-1 text-xs font-semibold text-[#000077]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1367FF]" aria-hidden="true" />
                Acceso seguro para personal autorizado
              </div>
              <h2 className="text-xl font-bold text-[#000077]">
                Plataforma de gestión clínica y seguimiento
              </h2>
              <p className="text-sm text-[#4D4D51] leading-relaxed">
                Inicie sesión con su correo autorizado en SISA Salud para consultar el padrón de participantes, registrar casos y gestionar seguimientos.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                data-testid="button-go-sign-in"
                onClick={() => setLocation('/sign-in')}
                className="w-full h-12 rounded-lg bg-[#000077] hover:bg-[#1367FF] active:bg-[#00005c] text-white font-semibold text-base tracking-wide transition-colors cursor-pointer shadow-sm inline-flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Iniciar sesión
              </button>

              <button
                type="button"
                data-testid="button-go-sign-up"
                onClick={() => setLocation('/sign-up')}
                className="w-full h-11 rounded-lg border border-[#000077]/20 hover:border-[#1367FF] hover:bg-[#1367FF]/[0.05] text-[#000077] font-semibold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                Activar mi cuenta autorizada
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Subtle bottom brand accent */}
      <footer className="w-full px-6 sm:px-10 md:px-14 py-5 flex items-center justify-between text-xs text-[#4D4D51]/80">
        <span>SISA Salud · Sistemas Analíticos</span>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-[#000077]" />
          <span className="h-2 w-2 rounded-full bg-[#1367FF]" />
          <span className="h-2 w-2 rounded-full bg-[#06CCCC]" />
          <span className="h-2 w-2 rounded-full bg-[#FC7000]" />
        </div>
      </footer>
    </div>
  );
}
