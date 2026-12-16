import { useState, type FormEvent } from 'react';
import { Search, UserRound } from 'lucide-react';
import {
  useGetCasoByNumero,
  type Caso,
} from '@workspace/api-client-react';

function normalizeNumeroCaso(value: string): string | null {
  const match = /^(?:CASO-)?(\d{1,10})$/i.exec(value.trim());
  if (!match) return null;
  return `CASO-${match[1].padStart(6, '0')}`;
}

function formatFecha(fecha: string): string {
  const parts = fecha.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : fecha;
}

export default function GestionaAnemiaLookup({
  onManageCase,
  actionLabel = 'Gestionar caso',
}: {
  onManageCase: (caso: Caso) => void;
  actionLabel?: string;
}) {
  const [numeroCaso, setNumeroCaso] = useState('');
  const [numeroCasoBuscado, setNumeroCasoBuscado] = useState('');
  const [errorValidacion, setErrorValidacion] = useState('');
  const casoQuery = useGetCasoByNumero(numeroCasoBuscado, {
    query: { enabled: numeroCasoBuscado !== '' },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeNumeroCaso(numeroCaso);
    if (!normalized) {
      setNumeroCasoBuscado('');
      setErrorValidacion(
        'Ingrese un número de caso válido, por ejemplo CASO-000001.',
      );
      return;
    }

    setErrorValidacion('');
    if (normalized === numeroCasoBuscado) {
      void casoQuery.refetch();
    } else {
      setNumeroCasoBuscado(normalized);
    }
  }

  const caso = casoQuery.data;
  const telefonoSeguimiento =
    caso && caso.edad < 18
      ? caso.telefonoApoderado
      : caso?.telefonoParticipante;
  const etiquetaTelefono =
    caso && caso.edad < 18
      ? 'Teléfono del apoderado'
      : 'Teléfono del participante';

  return (
    <div className="mx-auto w-full max-w-3xl py-6">
      <section className="overflow-hidden rounded-2xl border border-[#000077]/14 bg-white shadow-[0_8px_30px_-14px_rgba(0,0,119,0.12)]">
        <div
          className="h-1.5 w-full bg-gradient-to-r from-white via-[#1367FF] to-[#000077]"
          aria-hidden="true"
        />
        <div className="space-y-6 p-6 sm:p-8">
          <div className="space-y-1.5">
            <h2 className="font-[Montserrat] text-lg font-bold tracking-tight text-[#000077] sm:text-xl">
              Buscar un caso de anemia
            </h2>
            <p className="text-sm text-[#4D4D51]">
              Ingrese el número generado al crear la ficha en Detecta-Anemia.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <label className="sr-only" htmlFor="numero-caso-gestiona-anemia">
              Número de caso
            </label>
            <input
              id="numero-caso-gestiona-anemia"
              data-testid="input-case-number-lookup"
              name="numero_caso"
              type="text"
              autoComplete="off"
              placeholder="CASO-000001"
              value={numeroCaso}
              onChange={(event) => {
                setNumeroCaso(event.target.value);
                setNumeroCasoBuscado('');
                setErrorValidacion('');
              }}
              className="h-11 min-w-0 flex-1 rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] placeholder:text-[#4D4D51]/50 focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
            />
            <button
              type="submit"
              data-testid="button-search-case"
              disabled={casoQuery.isFetching}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#000077] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1367FF] disabled:cursor-wait disabled:opacity-60"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {casoQuery.isFetching ? 'Buscando...' : 'Buscar caso'}
            </button>
          </form>

          {errorValidacion && (
            <p className="rounded-lg border border-[#FC7000]/25 bg-[#FC7000]/8 px-3.5 py-2.5 text-sm font-medium text-[#FC7000]" role="alert">
              {errorValidacion}
            </p>
          )}

          {casoQuery.isError && (
            <p className="rounded-lg border border-[#FC7000]/25 bg-[#FC7000]/8 px-3.5 py-2.5 text-sm font-medium text-[#FC7000]" role="alert">
              No se encontró el caso. Verifique el número e intente nuevamente.
            </p>
          )}

          {caso && (
            <section
              aria-label={`Datos del caso ${caso.numeroCaso}`}
              className="space-y-4 rounded-xl border border-[#1367FF]/20 bg-[#1367FF]/[0.04] p-4 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1367FF]/25 bg-white text-[#000077]">
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#4D4D51]/75">
                    Caso encontrado
                  </p>
                  <p className="font-mono text-base font-bold text-[#000077]">
                    {caso.numeroCaso}
                  </p>
                  <p className="mt-1 font-semibold text-[#000077]">
                    {caso.apellidosParticipante}, {caso.nombresParticipante}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-3 border-t border-[#000077]/10 pt-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold text-[#4D4D51]">
                    Fecha de nacimiento
                  </dt>
                  <dd className="mt-0.5 text-sm text-[#000077]">
                    {formatFecha(caso.fechaNacimiento)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#4D4D51]">Edad</dt>
                  <dd className="mt-0.5 text-sm text-[#000077]">
                    {caso.edad} {caso.edad === 1 ? 'año' : 'años'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#4D4D51]">
                    DNI del participante
                  </dt>
                  <dd className="mt-0.5 text-sm text-[#000077]">
                    {caso.dniParticipante}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-[#4D4D51]">
                    Apoderado
                  </dt>
                  <dd className="mt-0.5 text-sm text-[#000077]">
                    {caso.apellidosApoderado || caso.nombresApoderado
                      ? `${caso.apellidosApoderado ?? ''}, ${caso.nombresApoderado ?? ''}`.replace(
                          /^, |, $/g,
                          '',
                        )
                      : 'Sin datos registrados'}
                  </dd>
                </div>
                {caso.dniApoderado && (
                  <div>
                    <dt className="text-xs font-semibold text-[#4D4D51]">
                      DNI del apoderado
                    </dt>
                    <dd className="mt-0.5 text-sm text-[#000077]">
                      {caso.dniApoderado}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs font-semibold text-[#4D4D51]">
                    {etiquetaTelefono}
                  </dt>
                  <dd
                    data-testid="text-telefono-seguimiento"
                    className="mt-0.5 text-sm text-[#000077]"
                  >
                    {telefonoSeguimiento || 'No registrado'}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                data-testid={`button-gestionar-caso-${caso.numeroCaso}`}
                onClick={() => onManageCase(caso)}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#000077] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1367FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1367FF] focus-visible:ring-offset-2"
              >
                {actionLabel}
              </button>
            </section>
          )}
        </div>
      </section>
    </div>
  );
}
