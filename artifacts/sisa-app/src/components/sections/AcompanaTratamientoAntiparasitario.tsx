import { useEffect, useRef, useState } from 'react';
import {
  type AcompanaAnemiaInput,
  useGetAcompanaAnemia,
  useUpsertAcompanaAnemia,
} from '@workspace/api-client-react';

interface AcompanaTratamientoAntiparasitarioProps {
  numeroCaso: string;
  visita: number;
  numeroAdicional?: number;
  esFichaNinosPequenos?: boolean;
  omitirAsteriscos?: boolean;
}

const RESPUESTAS = [
  { value: 'albendazol', label: 'Albendazol' },
  { value: 'mebendazol', label: 'Mebendazol' },
  { value: 'otro', label: 'Otro' },
  { value: 'no_sabe', label: 'No sabe cuál' },
] as const;

export default function AcompanaTratamientoAntiparasitario({
  numeroCaso,
  visita,
  numeroAdicional = 0,
  esFichaNinosPequenos = false,
  omitirAsteriscos = false,
}: AcompanaTratamientoAntiparasitarioProps) {
  const answersQuery = useGetAcompanaAnemia(numeroCaso, visita);
  const { mutateAsync: saveAnswers, isPending } = useUpsertAcompanaAnemia();
  const hydrated = useRef(false);
  const lastSaved = useRef<string | null>(null);
  const saveRevision = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [recibeTratamiento, setRecibeTratamiento] = useState<boolean | null>(
    null,
  );
  const [medicamento, setMedicamento] =
    useState<AcompanaAnemiaInput['medicamento']>(null);
  const [otroMedicamento, setOtroMedicamento] = useState('');

  useEffect(() => {
    if (!answersQuery.data || hydrated.current) return;

    const saved = answersQuery.data;
    setRecibeTratamiento(saved.recibeTratamiento);
    setMedicamento(saved.medicamento);
    setOtroMedicamento(saved.otroMedicamento ?? '');
    lastSaved.current = JSON.stringify({
      recibeTratamiento: saved.recibeTratamiento,
      medicamento: saved.medicamento,
      otroMedicamento: saved.otroMedicamento,
    });
    hydrated.current = true;
    setLoaded(true);
  }, [answersQuery.data]);

  useEffect(() => {
    if (!loaded || recibeTratamiento === null) return;

    const payload: AcompanaAnemiaInput = {
      recibeTratamiento,
      medicamento: recibeTratamiento ? medicamento : null,
      otroMedicamento:
        recibeTratamiento && medicamento === 'otro' ? otroMedicamento : null,
    };
    const snapshot = JSON.stringify(payload);
    if (snapshot === lastSaved.current) return;

    const revision = ++saveRevision.current;
    const timeout = window.setTimeout(() => {
      void saveAnswers(
        { numeroCaso, visita, data: payload },
        {
          onSuccess: () => {
            if (revision !== saveRevision.current) return;
            lastSaved.current = snapshot;
            setSaveError('');
          },
          onError: () => {
            if (revision === saveRevision.current) {
              setSaveError('No se pudieron guardar las respuestas. Intente nuevamente.');
            }
          },
        },
      ).catch(() => undefined);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [
    loaded,
    medicamento,
    numeroCaso,
    otroMedicamento,
    recibeTratamiento,
    saveAnswers,
    retryCount,
    visita,
  ]);

  const isDisabled = !loaded || answersQuery.isError;

  return (
    <section
      aria-labelledby={`acompana-tratamiento-antiparasitario-${visita}`}
      className="mt-7 space-y-5"
    >
      <div className="flex items-center gap-2.5 border-b border-[#000077]/12 pb-2.5">
        <span
          className="h-5 w-1 shrink-0 rounded-full bg-[#FC7000]"
          aria-hidden="true"
        />
        <h2
          id={`acompana-tratamiento-antiparasitario-${visita}`}
          className="font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base"
        >
          TRATAMIENTO ANTIPARASITARIO
        </h2>
      </div>

      {answersQuery.isLoading && (
        <p role="status" className="text-sm text-[#4D4D51]">
          Cargando respuestas guardadas…
        </p>
      )}
      {answersQuery.isError && (
        <p role="alert" className="text-sm font-medium text-[#9B1C1C]">
          No se pudieron cargar las respuestas guardadas. Recargue la ficha antes
          de responder.
        </p>
      )}

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#000077] sm:text-base">
          {18 + numeroAdicional}. ¿Recibe actualmente algún tratamiento antiparasitario?
        </legend>
        <div className="flex flex-wrap gap-3">
          {[
            { value: true, label: 'Sí' },
            { value: false, label: 'No' },
          ].map((option) => (
            <label
              key={String(option.value)}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                recibeTratamiento === option.value
                  ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                  : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
              }`}
            >
              <input
                type="radio"
                name={`tratamiento-antiparasitario-${visita}`}
                value={String(option.value)}
                checked={recibeTratamiento === option.value}
                data-testid={`radio-tratamiento-antiparasitario-${option.value ? 'si' : 'no'}-${visita}`}
                disabled={isDisabled}
                onChange={() => {
                  setRecibeTratamiento(option.value);
                  if (!option.value) {
                    setMedicamento(null);
                    setOtroMedicamento('');
                  }
                }}
                className="accent-[#000077]"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      {recibeTratamiento === true && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            {19 + numeroAdicional}. ¿Qué medicamento antiparasitario recibe?
            {omitirAsteriscos || esFichaNinosPequenos ? '' : ' *'}
          </legend>
          <div className="flex flex-wrap gap-3">
            {RESPUESTAS.map((option) => (
              <label
                key={option.value}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                  medicamento === option.value
                    ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                    : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                }`}
              >
                <input
                  type="radio"
                  name={`medicamento-antiparasitario-${visita}`}
                  value={option.value}
                  checked={medicamento === option.value}
                  data-testid={`radio-medicamento-antiparasitario-${option.value}-${visita}`}
                  disabled={isDisabled}
                  onChange={() => {
                    setMedicamento(option.value);
                    if (option.value !== 'otro') setOtroMedicamento('');
                  }}
                  className="accent-[#000077]"
                />
                {option.label}
              </label>
            ))}
          </div>
          {medicamento === 'otro' && (
            <div className="space-y-2">
              <label
                htmlFor={`otro-medicamento-antiparasitario-${visita}`}
                className="block text-sm font-semibold text-[#000077]"
              >
                Especifique el medicamento
              </label>
              <input
                id={`otro-medicamento-antiparasitario-${visita}`}
                data-testid={`input-otro-medicamento-antiparasitario-${visita}`}
                type="text"
                value={otroMedicamento}
                disabled={isDisabled}
                onChange={(event) => setOtroMedicamento(event.target.value)}
                className="h-11 w-full max-w-md rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
              />
            </div>
          )}
        </fieldset>
      )}
      {saveError && (
        <div className="space-y-2">
          <p role="alert" className="text-sm font-medium text-[#9B1C1C]">
            {saveError}
          </p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="text-sm font-semibold text-[#1367FF] underline underline-offset-2"
          >
            Reintentar guardar
          </button>
        </div>
      )}
      {loaded && isPending && (
        <p role="status" className="text-xs text-[#4D4D51]">
          Guardando respuestas…
        </p>
      )}
    </section>
  );
}
