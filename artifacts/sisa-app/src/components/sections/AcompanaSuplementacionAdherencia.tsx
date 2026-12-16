import { useState } from 'react';
import AcompanaMultiSelectDropdown from '@/components/sections/AcompanaMultiSelectDropdown';

interface AcompanaSuplementacionAdherenciaProps {
  visita: number;
  esMenor?: boolean;
  esFichaNinosPequenos?: boolean;
  omitirAsteriscos?: boolean;
  numeroAdicional?: number;
}

const FREQUENCY_OPTIONS = [
  { value: 'diario', label: 'Todos los días o casi todos' },
  { value: 'algunos_dias', label: 'Algunos días' },
  { value: 'no_lo_toma', label: 'No lo toma' },
  {
    value: 'no_indicado',
    label: 'No le han indicado suplemento',
  },
] as const;

const REASONS_FOR_NOT_TAKING = [
  { value: 'molestias_digestivas', label: 'Molestias digestivas' },
  { value: 'sabor', label: 'No le gusta el sabor' },
  { value: 'olvido', label: 'Olvido' },
  {
    value: 'sin_suplemento',
    label: 'Se acabó o no se lo entregaron',
  },
  {
    value: 'indicacion_medica',
    label: 'Lo suspendió por indicación médica o enfermedad',
  },
  { value: 'otro', label: 'Otro' },
] as const;

const optionLabelClass =
  'inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors';

export default function AcompanaSuplementacionAdherencia({
  visita,
  esMenor = false,
  esFichaNinosPequenos = false,
  omitirAsteriscos = false,
  numeroAdicional: numeroAdicionalProp,
}: AcompanaSuplementacionAdherenciaProps) {
  const [frecuencia, setFrecuencia] = useState<string | null>(null);
  const [diasSemana, setDiasSemana] = useState<number | null>(null);
  const [motivos, setMotivos] = useState<string[]>([]);
  const [alcanzaHastaVisita, setAlcanzaHastaVisita] = useState<string | null>(
    null,
  );
  const numeroAdicional = numeroAdicionalProp ?? (esMenor ? 1 : 0);

  function toggleMotivo(value: string) {
    setMotivos((current) =>
      current.includes(value)
        ? current.filter((motivo) => motivo !== value)
        : [...current, value],
    );
  }

  const showDaysQuestion =
    frecuencia === 'diario' || frecuencia === 'algunos_dias';
  const showReasonsQuestion =
    frecuencia === 'algunos_dias' || frecuencia === 'no_lo_toma';

  return (
    <section
      aria-labelledby={`acompana-suplementacion-${visita}`}
      className="mt-7 space-y-6"
    >
      <div className="flex items-center gap-2.5 border-b border-[#000077]/12 pb-2.5">
        <span
          className="h-5 w-1 shrink-0 rounded-full bg-[#FC7000]"
          aria-hidden="true"
        />
        <h2
          id={`acompana-suplementacion-${visita}`}
          className="font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base"
        >
          SUPLEMENTACIÓN Y ADHERENCIA
        </h2>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#000077] sm:text-base">
          {14 + numeroAdicional}. ¿Está tomando el suplemento de hierro?
        </legend>
        <div className="flex flex-wrap gap-3">
          {FREQUENCY_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={`${optionLabelClass} ${
                frecuencia === option.value
                  ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                  : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
              }`}
            >
              <input
                type="radio"
                name={`frecuencia-suplemento-${visita}`}
                value={option.value}
                checked={frecuencia === option.value}
                data-testid={`radio-frecuencia-suplemento-${option.value}-${visita}`}
                onChange={() => {
                  setFrecuencia(option.value);
                  setDiasSemana(null);
                  setMotivos([]);
                  setAlcanzaHastaVisita(null);
                }}
                className="accent-[#000077]"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      {showDaysQuestion && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            {15 + numeroAdicional}. En los últimos 7 días, ¿cuántos días tomó el suplemento?
          </legend>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
            {Array.from({ length: 8 }, (_, days) => (
              <label
                key={days}
                className={`${optionLabelClass} justify-center ${
                  diasSemana === days
                    ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                    : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                }`}
              >
                <input
                  type="radio"
                  name={`dias-suplemento-${visita}`}
                  value={days}
                  checked={diasSemana === days}
                  data-testid={`radio-dias-suplemento-${days}-${visita}`}
                  onChange={() => setDiasSemana(days)}
                  className="accent-[#000077]"
                />
                {days}
              </label>
            ))}
          </div>
          {diasSemana !== null && (
            <p
              data-testid={`status-adherencia-suplemento-${visita}`}
              role="status"
              className={`rounded-lg border px-4 py-3 text-sm font-semibold ${
                diasSemana >= 6
                  ? 'border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] text-[#000077]'
                  : 'border-[#FC7000]/30 bg-[#FC7000]/[0.06] text-[#000077]'
              }`}
            >
              {diasSemana >= 6
                ? 'La adherencia es adecuada'
                : 'La adherencia no es adecuada'}
            </p>
          )}
        </fieldset>
      )}

      {showReasonsQuestion && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            {16 + numeroAdicional}. ¿Por qué no lo toma bien?
          </legend>
          {esFichaNinosPequenos ? (
            <AcompanaMultiSelectDropdown
              ariaLabel="Seleccionar motivos por los que no toma bien el suplemento"
              testIdPrefix={`checkbox-motivo-suplemento-${visita}`}
              options={REASONS_FOR_NOT_TAKING}
              selectedValues={motivos}
              onToggle={toggleMotivo}
            />
          ) : (
            <div className="flex flex-col gap-3">
              {REASONS_FOR_NOT_TAKING.map((option) => (
                <label
                  key={option.value}
                  className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]"
                >
                  <input
                    type="checkbox"
                    value={option.value}
                    checked={motivos.includes(option.value)}
                    data-testid={`checkbox-motivo-suplemento-${option.value}-${visita}`}
                    onChange={() => toggleMotivo(option.value)}
                    className="accent-[#000077]"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          )}
        </fieldset>
      )}

      {showDaysQuestion && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            {17 + numeroAdicional}. ¿El suplemento que tiene alcanza hasta la siguiente visita?
            {omitirAsteriscos || esFichaNinosPequenos ? '' : ' *'}
          </legend>
          <div className="flex flex-wrap gap-3">
            {[
              { value: 'si', label: 'Sí' },
              { value: 'no', label: 'No' },
            ].map((option) => (
              <label
                key={option.value}
                className={`${optionLabelClass} ${
                  alcanzaHastaVisita === option.value
                    ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                    : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                }`}
              >
                <input
                  type="radio"
                  name={`alcanza-suplemento-${visita}`}
                  value={option.value}
                  checked={alcanzaHastaVisita === option.value}
                  data-testid={`radio-alcanza-suplemento-${option.value}-${visita}`}
                  onChange={() => setAlcanzaHastaVisita(option.value)}
                  className="accent-[#000077]"
                />
                {option.label}
              </label>
            ))}
          </div>
          {alcanzaHastaVisita === 'no' && (
            <p
              data-testid={`warning-reposicion-suplemento-${visita}`}
              role="status"
              className="rounded-lg border border-[#FC7000]/30 bg-[#FC7000]/[0.06] px-4 py-3 text-sm font-semibold text-[#000077]"
            >
              SISA coordina la reposición con el establecimiento de salud.
            </p>
          )}
        </fieldset>
      )}
    </section>
  );
}
