import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, User } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedUser, setSubmittedUser] = useState<string | null>(null);

  const logoSrc = `${import.meta.env.BASE_URL}logo-sistemas-analiticos.png`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedUser = username.trim();

    if (!trimmedUser || !password) {
      setSubmittedUser(null);
      setError('Por favor, ingrese su usuario y contraseña.');
      return;
    }

    setError(null);
    setSubmittedUser(trimmedUser);
  }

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

      {/* Main centered login form */}
      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <section
          aria-label="Inicio de sesión"
          className="w-full max-w-md bg-white rounded-2xl border border-[#000077]/12 shadow-[0_12px_40px_-16px_rgba(0,0,119,0.14)] overflow-hidden"
        >
          {/* Subtle top accent stripe on the login card */}
          <div className="h-1 w-full flex" aria-hidden="true">
            <div className="bg-[#000077] flex-[82]" />
            <div className="bg-[#FC7000] flex-[18]" />
          </div>

          <form onSubmit={handleSubmit} className="p-8 sm:p-10 space-y-6" noValidate>
            <div className="space-y-2">
              <label
                htmlFor="usuario"
                className="block text-sm font-semibold tracking-wide text-[#000077]"
              >
                Usuario
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[#4D4D51]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="usuario"
                  name="usuario"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError(null);
                    if (submittedUser) setSubmittedUser(null);
                  }}
                  className="w-full h-12 pl-10 pr-4 rounded-lg border border-[#4D4D51]/25 bg-white text-[#000077] text-base font-normal transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="contrasena"
                className="block text-sm font-semibold tracking-wide text-[#000077]"
              >
                Contraseña
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#4D4D51]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="contrasena"
                  name="contrasena"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                    if (submittedUser) setSubmittedUser(null);
                  }}
                  className="w-full h-12 pl-10 pr-11 rounded-lg border border-[#4D4D51]/25 bg-white text-[#000077] text-base font-normal transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#4D4D51]/70 hover:text-[#000077] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="text-sm text-[#FC7000] bg-[#FC7000]/8 border border-[#FC7000]/25 rounded-lg px-3.5 py-2.5 font-medium"
              >
                {error}
              </p>
            )}

            {submittedUser && (
              <p
                role="status"
                className="text-sm text-[#000077] bg-[#06CCCC]/12 border border-[#06CCCC]/40 rounded-lg px-3.5 py-2.5 font-medium"
              >
                Credenciales ingresadas para {submittedUser}. Listo para conectar con la siguiente pantalla.
              </p>
            )}

            <button
              type="submit"
              className="w-full h-12 rounded-lg bg-[#000077] hover:bg-[#1367FF] active:bg-[#00005c] text-white font-semibold text-base tracking-wide transition-colors cursor-pointer shadow-sm"
            >
              Iniciar sesión
            </button>
          </form>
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
