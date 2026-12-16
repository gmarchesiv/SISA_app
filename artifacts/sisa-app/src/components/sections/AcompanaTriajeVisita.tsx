import { useState } from 'react';
import AcompanaMultiSelectDropdown from '@/components/sections/AcompanaMultiSelectDropdown';

interface AcompanaTriajeVisitaProps {
  visita: number;
  esMenor?: boolean;
  esAdolescente?: boolean;
  esGestante?: boolean;
  esFichaNinosPequenos?: boolean;
  omitirAsteriscos?: boolean;
  esNinoUnoDos?: boolean;
  sexoParticipante?: 'Masculino' | 'Femenino';
}

const SIGNOS_SINTOMAS = [
  {
    value: 'palidez',
    label: 'Palidez de piel, palmas o conjuntivas',
  },
  {
    value: 'cansancio_sueno',
    label: 'Cansancio o sueño excesivo',
  },
  {
    value: 'mareos_dolor_cabeza',
    label: 'Mareos o dolor de cabeza',
  },
  {
    value: 'latidos_falta_aire',
    label: 'Latidos rápidos o falta de aire con esfuerzo leve',
  },
  { value: 'ninguno', label: 'Ninguno' },
] as const;

const OTRAS_CONDICIONES = [
  {
    value: 'enfermedad_cronica',
    label: 'Enfermedad crónica diagnosticada',
  },
  {
    value: 'infeccion_reciente',
    label: 'Infección reciente (urinaria, diarrea, tos o fiebre)',
  },
  {
    value: 'cambios_animo',
    label: 'Cambios en el ánimo (por ejemplo, tristeza, ansiedad o mucho cansancio)',
  },
  { value: 'otra', label: 'Otra' },
  { value: 'ninguna', label: 'Ninguna' },
] as const;

const OTRAS_CONDICIONES_MENOR_UN_ANO = [
  {
    value: 'prematuridad_bajo_peso',
    label: 'Prematuridad o bajo peso al nacer',
  },
  {
    value: 'discapacidad_enfermedad_cronica',
    label: 'Discapacidad o enfermedad crónica diagnosticada',
  },
  {
    value: 'infeccion_reciente',
    label: 'Infección reciente (diarrea, tos o fiebre)',
  },
  {
    value: 'retraso_movimiento',
    label:
      'Retraso o dificultad en el movimiento (por ejemplo, no sostiene la cabeza, no se voltea o no se sienta para su edad)',
  },
  {
    value: 'retraso_lenguaje',
    label:
      'Retraso o dificultad en el lenguaje (por ejemplo, no balbucea para su edad)',
  },
  {
    value: 'cambios_conducta_animo',
    label:
      'Cambios en la conducta o el ánimo (por ejemplo, mucha irritabilidad, llanto frecuente o poco interés por jugar)',
  },
  { value: 'otra', label: 'Otra' },
  { value: 'ninguna', label: 'Ninguna' },
] as const;

const DECIMAL_FIELDS = [
  { key: 'peso', number: 6, label: 'Peso (kg)' },
  { key: 'talla', number: 7, label: 'Talla (cm)' },
  { key: 'temperatura', number: 8, label: 'Temperatura (°C)' },
] as const;

const PERIMETRO_ABDOMINAL_FIELD = {
  key: 'perimetro_abdominal',
  number: 9,
  label: 'Perímetro abdominal (cm)',
} as const;

const VERIFICACION_VACUNAS_OPTIONS = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
  { value: 'no_se_mostro', label: 'No se mostró el carné' },
] as const;

const checkLabelClass =
  'inline-flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]';

function decimalInputIsValid(value: string) {
  return /^\d*([.,]\d*)?$/.test(value);
}

function WarningMessage({ children }: { children: string }) {
  return (
    <p
      role="status"
      className="rounded-lg border border-[#FC7000]/30 bg-[#FC7000]/[0.06] px-4 py-3 text-sm font-semibold text-[#000077]"
    >
      {children}
    </p>
  );
}

export default function AcompanaTriajeVisita({
  visita,
  esMenor = false,
  esAdolescente = false,
  esGestante = false,
  esFichaNinosPequenos = false,
  omitirAsteriscos = false,
  esNinoUnoDos = false,
  sexoParticipante,
}: AcompanaTriajeVisitaProps) {
  const [decimalValues, setDecimalValues] = useState<Record<string, string>>(
    {},
  );
  const [signosSintomas, setSignosSintomas] = useState<string[]>([]);
  const [otrasCondiciones, setOtrasCondiciones] = useState<string[]>([]);
  const [otraCondicionTexto, setOtraCondicionTexto] = useState('');
  const [controlPrenatal, setControlPrenatal] = useState<string | null>(null);
  const [vacunasAlDia, setVacunasAlDia] = useState<string | null>(null);
  const [vacunasVerificadas, setVacunasVerificadas] = useState<string | null>(
    null,
  );
  const numeroAdicional = esMenor ? 1 : 0;
  const numeroAdicionalVacunas = esMenor && !esAdolescente ? 1 : 0;
  const numeroPreguntaVacunas = esFichaNinosPequenos
    ? 13
    : 12 + numeroAdicionalVacunas;
  const numeroPreguntaVerificacionVacunas = esFichaNinosPequenos
    ? 14
    : 13 + numeroAdicionalVacunas;
  const otrasCondicionesVisibles = esFichaNinosPequenos
    ? OTRAS_CONDICIONES_MENOR_UN_ANO
    : esMenor && sexoParticipante === 'Femenino'
      ? [
          ...OTRAS_CONDICIONES.slice(0, 3),
          {
            value: 'menstruacion_abundante',
            label: 'Menstruación abundante o que dura más de lo habitual',
          },
          ...OTRAS_CONDICIONES.slice(3),
        ]
      : OTRAS_CONDICIONES;
  const decimalFields = esMenor
    ? [...DECIMAL_FIELDS, PERIMETRO_ABDOMINAL_FIELD]
    : DECIMAL_FIELDS;

  function toggleSelection(
    current: string[],
    setCurrent: (next: string[]) => void,
    value: string,
  ) {
    setCurrent(
      current.includes(value)
        ? current.filter((selected) => selected !== value)
        : [...current, value],
    );
  }

  return (
    <section
      aria-labelledby={`acompana-triaje-visita-${visita}`}
      className="mt-7 space-y-6"
    >
      <div className="flex items-center gap-2.5 border-b border-[#000077]/12 pb-2.5">
        <span
          className="h-5 w-1 shrink-0 rounded-full bg-[#FC7000]"
          aria-hidden="true"
        />
        <h2
          id={`acompana-triaje-visita-${visita}`}
          className="font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base"
        >
          TRIAJE DE LA VISITA
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {decimalFields.map((field) => (
          <div key={field.key} className="space-y-2">
            <label
              htmlFor={`acompana-triaje-${field.key}-${visita}`}
              className="block text-sm font-semibold text-[#000077]"
            >
              {field.number}. {field.label}
            </label>
            <input
              id={`acompana-triaje-${field.key}-${visita}`}
              data-testid={`input-acompana-triaje-${field.key}-${visita}`}
              type="text"
              inputMode="decimal"
              pattern="[0-9]*[.,]?[0-9]*"
              value={decimalValues[field.key] ?? ''}
              onChange={(event) => {
                const nextValue = event.target.value;
                if (decimalInputIsValid(nextValue)) {
                  setDecimalValues((current) => ({
                    ...current,
                    [field.key]: nextValue,
                  }));
                }
              }}
              className="h-11 w-full rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
            />
          </div>
        ))}
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#000077] sm:text-base">
          {9 + numeroAdicional}. ¿Tiene alguno de estos signos o síntomas?
        </legend>
        {esFichaNinosPequenos || esAdolescente || esGestante ? (
          <AcompanaMultiSelectDropdown
            ariaLabel="Seleccionar signos o síntomas"
            testIdPrefix={`checkbox-signo-sintoma-${visita}`}
            options={SIGNOS_SINTOMAS}
            selectedValues={signosSintomas}
            onToggle={(value) =>
              toggleSelection(signosSintomas, setSignosSintomas, value)
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {SIGNOS_SINTOMAS.map((option) => (
              <label key={option.value} className={checkLabelClass}>
                <input
                  type="checkbox"
                  value={option.value}
                  checked={signosSintomas.includes(option.value)}
                  data-testid={`checkbox-signo-sintoma-${option.value}-${visita}`}
                  onChange={() =>
                    toggleSelection(
                      signosSintomas,
                      setSignosSintomas,
                      option.value,
                    )
                  }
                  className="accent-[#000077]"
                />
                {option.label}
              </label>
            ))}
          </div>
        )}
        <p className="text-sm text-[#4D4D51]">
          Nota: En caso de reportarse latidos rápidos o falta de aire con
          esfuerzo leve, se refiere el caso de inmediato al establecimiento de
          salud.
        </p>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#000077] sm:text-base">
          {10 + numeroAdicional}. ¿Tiene alguna otra condición de salud?
        </legend>
        {esFichaNinosPequenos || esAdolescente || esGestante ? (
          <AcompanaMultiSelectDropdown
            ariaLabel={
              esGestante
                ? 'Seleccionar otras condiciones de salud de la gestante'
                : 'Seleccionar otras condiciones de salud del menor'
            }
            testIdPrefix={`checkbox-otra-condicion-${visita}`}
            options={otrasCondicionesVisibles}
            selectedValues={otrasCondiciones}
            onToggle={(value) =>
              toggleSelection(otrasCondiciones, setOtrasCondiciones, value)
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {otrasCondicionesVisibles.map((option) => (
              <label key={option.value} className={checkLabelClass}>
                <input
                  type="checkbox"
                  value={option.value}
                  checked={otrasCondiciones.includes(option.value)}
                  data-testid={`checkbox-otra-condicion-${option.value}-${visita}`}
                  onChange={() =>
                    toggleSelection(
                      otrasCondiciones,
                      setOtrasCondiciones,
                      option.value,
                    )
                  }
                  className="accent-[#000077]"
                />
                {option.label}
              </label>
            ))}
          </div>
        )}
        {otrasCondiciones.includes('otra') && (
          <div className="space-y-2">
            <label
              htmlFor={`acompana-otra-condicion-${visita}`}
              className="block text-sm font-semibold text-[#000077]"
            >
              Describa la otra condición
            </label>
            <input
              id={`acompana-otra-condicion-${visita}`}
              data-testid={`input-acompana-otra-condicion-${visita}`}
              type="text"
              value={otraCondicionTexto}
              onChange={(event) => setOtraCondicionTexto(event.target.value)}
              className="h-11 w-full rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
            />
          </div>
        )}
      </fieldset>

      {esFichaNinosPequenos ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            12. ¿Acudió al control de crecimiento y desarrollo (CRED)?
          </legend>
          <div className="flex flex-wrap gap-3">
            {[
              { value: 'si', label: 'Sí' },
              { value: 'no', label: 'No' },
              {
                value: 'todavia_no_corresponde',
                label: 'Todavía no le corresponde',
              },
            ].map((option) => (
              <label
                key={option.value}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                  controlPrenatal === option.value
                    ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                    : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                }`}
              >
                <input
                  type="radio"
                  name={`control-cred-${visita}`}
                  value={option.value}
                  checked={controlPrenatal === option.value}
                  data-testid={`radio-control-cred-${option.value}-${visita}`}
                  onChange={() => setControlPrenatal(option.value)}
                  className="accent-[#000077]"
                />
                {option.label}
              </label>
            ))}
          </div>
          {controlPrenatal === 'no' && (
            <WarningMessage>SISA coordina el control</WarningMessage>
          )}
        </fieldset>
      ) : (
        !esAdolescente && (
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[#000077] sm:text-base">
              {11 + numeroAdicional}.{' '}
              {esMenor
                ? '¿Acudió a su control de salud?'
                : '¿Acudió a su control prenatal?'}
              {omitirAsteriscos ? '' : ' *'}
            </legend>
            <div className="flex flex-wrap gap-3">
              {[
                { value: 'si', label: 'Sí' },
                { value: 'no', label: 'No' },
                {
                  value: 'todavia_no_corresponde',
                  label: 'Todavía no le corresponde',
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                    controlPrenatal === option.value
                      ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                      : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                  }`}
                >
                  <input
                    type="radio"
                    name={`control-prenatal-${visita}`}
                    value={option.value}
                    checked={controlPrenatal === option.value}
                    data-testid={`radio-control-prenatal-${option.value}-${visita}`}
                    onChange={() => setControlPrenatal(option.value)}
                    className="accent-[#000077]"
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {controlPrenatal === 'no' && (
              <WarningMessage>
                {esMenor
                  ? 'SISA: es necesario coordinar el control de salud del menor'
                  : 'SISA: es necesario coordinar el control prenatal'}
              </WarningMessage>
            )}
          </fieldset>
        )
      )}

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#000077] sm:text-base">
          {numeroPreguntaVacunas}.{' '}
          {esFichaNinosPequenos
            ? '¿El menor cumple con su esquema de vacunación completo para su edad?'
            : esAdolescente
              ? '¿El adolescente cumple con su esquema de vacunación completo para su edad?'
              : esMenor
                ? '¿El menor tiene las vacunas que le corresponden según su edad?'
                : '¿La gestante cumple con las vacunas que le corresponden durante el embarazo?'}
        </legend>
        <div className="flex flex-wrap gap-3">
          {[
            { value: 'si', label: 'Sí' },
            { value: 'no', label: 'No' },
          ].map((option) => (
            <label
              key={option.value}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                vacunasAlDia === option.value
                  ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                  : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
              }`}
            >
              <input
                type="radio"
                name={`vacunas-${esMenor ? 'menor' : 'gestante'}-${visita}`}
                value={option.value}
                checked={vacunasAlDia === option.value}
                data-testid={`radio-vacunas-${esMenor ? 'menor' : 'gestante'}-${option.value}-${visita}`}
                onChange={() => setVacunasAlDia(option.value)}
                className="accent-[#000077]"
              />
              {option.label}
            </label>
          ))}
        </div>
        {vacunasAlDia === 'no' && (
          <WarningMessage>
            {esFichaNinosPequenos
              ? 'SISA coordina coordina la vacunación pendiente con el establecimiento de salud'
              : esAdolescente
                ? 'Sisa coordina la vacunación pendiente con el establecimiento de salud'
                : 'SISA: es necesario coordinar las vacunaciones pendientes'}
          </WarningMessage>
        )}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#000077] sm:text-base">
          {numeroPreguntaVerificacionVacunas}.{' '}
          {esFichaNinosPequenos
            ? '¿Se verificó en el carné físico que las vacunas del menor están registradas con sello y firma?'
            : esAdolescente
              ? '¿Se verificó en el carné físico que las vacunas del adolescente están registradas con sello y firma?'
              : esMenor
                ? '¿Se verificó en el carné físico que las vacunas del menor están registradas con sello y firma?'
                : '¿Se verificó en el carné físico que las vacunas de la gestante están registradas con sello y firma?'}
        </legend>
        <div className="flex flex-wrap gap-3">
          {VERIFICACION_VACUNAS_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                vacunasVerificadas === option.value
                  ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                  : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
              }`}
            >
              <input
                type="radio"
                name={`verificacion-vacunas-${visita}`}
                value={option.value}
                checked={vacunasVerificadas === option.value}
                data-testid={`radio-verificacion-vacunas-${option.value}-${visita}`}
                onChange={() => setVacunasVerificadas(option.value)}
                className="accent-[#000077]"
              />
              {option.label}
            </label>
          ))}
        </div>
        {vacunasVerificadas === 'no' && (
          <WarningMessage>
            {esFichaNinosPequenos
              ? 'SISA coordina coordina la vacunación pendiente con el establecimiento de salud'
              : esAdolescente
                ? 'Sisa coordina la vacunación pendiente con el establecimiento de salud'
                : 'SISA: es necesario coordinar las vacunaciones pendientes'}
          </WarningMessage>
        )}
      </fieldset>
    </section>
  );
}
