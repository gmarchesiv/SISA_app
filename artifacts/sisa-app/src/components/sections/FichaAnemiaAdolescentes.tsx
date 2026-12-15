import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';

type ClasificacionAnemia =
  | 'sin_anemia'
  | 'anemia_leve'
  | 'anemia_moderada'
  | 'anemia_severa';

function classifyAnemiaDemo(
  adjustedHb: number | null,
): ClasificacionAnemia | null {
  if (adjustedHb === null) return null;
  return adjustedHb > 12 ? 'sin_anemia' : 'anemia_moderada';
}

interface FichaAnemiaAdolescentesProps {
  participantName?: string;
  participantAge?: number | null;
  onBack: () => void;
}

export default function FichaAnemiaAdolescentes({
  participantName,
  participantAge,
  onBack,
}: FichaAnemiaAdolescentesProps) {
  const [tomaSuplementoHierro, setTomaSuplementoHierro] = useState<
    'si' | 'no' | null
  >(null);
  const [diagnosticoPrevioAnemia, setDiagnosticoPrevioAnemia] = useState<
    'si' | 'no' | 'no_sabe' | null
  >(null);
  const [seTomoHemoglobina, setSeTomoHemoglobina] = useState<
    'si' | 'no' | null
  >(null);
  const [motivoNoToma, setMotivoNoToma] = useState<
    'no_acepto' | 'no_posible' | 'otro' | null
  >(null);
  const [motivoNoTomaOtro, setMotivoNoTomaOtro] = useState('');
  const [hemoglobinaObservada, setHemoglobinaObservada] = useState('');
  const [pcrResultado, setPcrResultado] = useState('');
  const [ferritinaResultado, setFerritinaResultado] = useState('');
  const [accionSinAnemia, setAccionSinAnemia] = useState<string[]>([]);
  const [accionLeveModerada, setAccionLeveModerada] = useState<
    'derivacion' | 'rechazo' | null
  >(null);
  const [accionSevera, setAccionSevera] = useState<
    'referencia' | 'rechazo' | null
  >(null);

  const q8Disabled = seTomoHemoglobina === 'si';
  const q9Enabled = seTomoHemoglobina === 'si';

  const parsedObservedHb =
    q9Enabled && hemoglobinaObservada.trim() !== ''
      ? Number(hemoglobinaObservada)
      : Number.NaN;
  const adjustedHbValue =
    q9Enabled && !Number.isNaN(parsedObservedHb)
      ? Math.max(0, parsedObservedHb - 2.0)
      : null;
  const hemoglobinaAjustada =
    adjustedHbValue !== null ? adjustedHbValue.toFixed(1) : '';
  const clasificacionAnemia = classifyAnemiaDemo(adjustedHbValue);

  const showPcrFerritina =
    clasificacionAnemia !== null && clasificacionAnemia !== 'sin_anemia';
  const nextSection = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = nextSection.current;
    if (!section) return;
    // Reveal the follow-up without moving focus away from the numeric input.
    const input = document.getElementById('hemoglobina-observada');
    if (!input) return;
    const needed = section.getBoundingClientRect().top + 160 - window.innerHeight;
    const available = input.getBoundingClientRect().top - 60;
    if (needed > 0 && available > 0) {
      window.scrollBy({ top: Math.min(needed, available), behavior: 'instant' });
    }
  }, [clasificacionAnemia]);

  const parsedPcr =
    showPcrFerritina && pcrResultado.trim() !== ''
      ? Number(pcrResultado)
      : Number.NaN;
  const clasificacionPcr: 'Sin inflamación' | 'Con inflamación' | '' =
    showPcrFerritina && !Number.isNaN(parsedPcr)
      ? parsedPcr < 5
        ? 'Sin inflamación'
        : 'Con inflamación'
      : '';

  const parsedFerritina =
    showPcrFerritina && ferritinaResultado.trim() !== ''
      ? Number(ferritinaResultado)
      : Number.NaN;
  const clasificacionFerritina:
    | 'Sin deficiencia de hierro'
    | 'Con deficiencia de hierro'
    | '' =
    showPcrFerritina &&
    !Number.isNaN(parsedFerritina) &&
    clasificacionPcr !== ''
      ? clasificacionPcr === 'Sin inflamación'
        ? parsedFerritina >= 15
          ? 'Sin deficiencia de hierro'
          : 'Con deficiencia de hierro'
        : parsedFerritina < 70
          ? 'Sin deficiencia de hierro'
          : 'Con deficiencia de hierro'
      : '';

  useEffect(() => {
    if (!showPcrFerritina) {
      setPcrResultado('');
      setFerritinaResultado('');
    }
  }, [showPcrFerritina]);

  useEffect(() => {
    if (clasificacionAnemia !== 'sin_anemia') {
      setAccionSinAnemia([]);
    }
    if (
      clasificacionAnemia !== 'anemia_leve' &&
      clasificacionAnemia !== 'anemia_moderada'
    ) {
      setAccionLeveModerada(null);
    }
    if (clasificacionAnemia !== 'anemia_severa') {
      setAccionSevera(null);
    }
  }, [clasificacionAnemia]);

  function toggleAccionSinAnemia(value: string) {
    setAccionSinAnemia((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    );
  }

  return (
    <div className="py-6 w-full max-w-3xl">
      <div className="mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-1.5 -ml-3 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a datos del participante</span>
        </button>
      </div>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="bg-white rounded-2xl border border-[#000077]/14 shadow-[0_8px_30px_-14px_rgba(0,0,119,0.12)] overflow-hidden"
      >
        {/* Top Detecta accent bar */}
        <div
          className="h-1.5 w-full bg-gradient-to-r from-white via-[#FFAD5F] to-[#FC7000]"
          aria-hidden="true"
        />

        {/* Questionnaire Header */}
        <div className="px-6 sm:px-8 pt-6 sm:pt-8 pb-5 border-b border-[#000077]/10 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wider uppercase bg-[#FC7000]/12 text-[#FC7000] border border-[#FC7000]/25">
              ETAPA: DETECTA
            </span>
            <h2 className="font-[Montserrat] text-lg sm:text-xl font-bold tracking-tight text-[#000077]">
              Ficha de anemia · Adolescentes
            </h2>
          </div>

          {(participantName || participantAge !== null) && (
            <div className="text-xs sm:text-sm text-[#4D4D51] bg-[#000077]/[0.03] border border-[#000077]/10 rounded-lg px-3.5 py-2">
              {participantName && (
                <div className="font-semibold text-[#000077]">
                  {participantName}
                </div>
              )}
              {participantAge !== null && participantAge !== undefined && (
                <div className="text-xs text-[#4D4D51]/80">
                  {participantAge} {participantAge === 1 ? 'año' : 'años'}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Questions */}
        <div className="p-6 sm:p-8 space-y-7">
          {/* Question 1 */}
          <fieldset className="space-y-3">
            <legend className="text-sm sm:text-base font-semibold text-[#000077]">
              1. ¿Toma suplemento de hierro?
            </legend>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              {(
                [
                  { value: 'si', label: 'Sí' },
                  { value: 'no', label: 'No' },
                ] as const
              ).map((option) => {
                const isChecked = tomaSuplementoHierro === option.value;
                return (
                  <label
                    key={option.value}
                    className="inline-flex items-center gap-3 cursor-pointer select-none group"
                  >
                    <input
                      type="radio"
                      name="toma_suplemento_hierro"
                      value={option.value}
                      checked={isChecked}
                      onChange={() => setTomaSuplementoHierro(option.value)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isChecked
                          ? 'border-[#000077] bg-[#000077]/5'
                          : 'border-[#4D4D51]/45 group-hover:border-[#1367FF]'
                      }`}
                    >
                      {isChecked && (
                        <span className="w-3 h-3 rounded-full bg-[#FC7000]" />
                      )}
                    </span>
                    <span
                      className={`text-sm sm:text-base font-medium ${
                        isChecked
                          ? 'text-[#000077] font-semibold'
                          : 'text-[#4D4D51]'
                      }`}
                    >
                      {option.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="border-t border-[#000077]/8" />

          {/* Question 2 */}
          <fieldset className="space-y-3">
            <legend className="text-sm sm:text-base font-semibold text-[#000077]">
              2. ¿Le han dicho antes que tiene anemia?
            </legend>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              {(
                [
                  { value: 'si', label: 'Sí' },
                  { value: 'no', label: 'No' },
                  { value: 'no_sabe', label: 'No sabe' },
                ] as const
              ).map((option) => {
                const isChecked = diagnosticoPrevioAnemia === option.value;
                return (
                  <label
                    key={option.value}
                    className="inline-flex items-center gap-3 cursor-pointer select-none group"
                  >
                    <input
                      type="radio"
                      name="diagnostico_previo_anemia"
                      value={option.value}
                      checked={isChecked}
                      onChange={() => setDiagnosticoPrevioAnemia(option.value)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isChecked
                          ? 'border-[#000077] bg-[#000077]/5'
                          : 'border-[#4D4D51]/45 group-hover:border-[#1367FF]'
                      }`}
                    >
                      {isChecked && (
                        <span className="w-3 h-3 rounded-full bg-[#FC7000]" />
                      )}
                    </span>
                    <span
                      className={`text-sm sm:text-base font-medium ${
                        isChecked
                          ? 'text-[#000077] font-semibold'
                          : 'text-[#4D4D51]'
                      }`}
                    >
                      {option.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <section aria-labelledby="triaje-heading" className="space-y-5">
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
              <span
                className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0"
                aria-hidden="true"
              />
              <h3
                id="triaje-heading"
                className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]"
              >
                TRIAJE
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                { name: 'peso', label: '3. Peso (kg)' },
                { name: 'talla', label: '4. Talla (cm)' },
                { name: 'temperatura', label: '5. Temperatura (°C)' },
                { name: 'perimetro_abdominal', label: '6. Perímetro abdominal (cm)' },
              ].map((field) => (
                <div key={field.name} className="space-y-2">
                  <label
                    htmlFor={`triaje-${field.name}`}
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    {field.label}
                  </label>
                  <input
                    id={`triaje-${field.name}`}
                    name={field.name}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* HEMOGLOBINA */}
          <section aria-labelledby="hemoglobina-heading" className="space-y-6 pt-2">
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
              <span
                className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0"
                aria-hidden="true"
              />
              <h3
                id="hemoglobina-heading"
                className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]"
              >
                HEMOGLOBINA
              </h3>
            </div>

            {/* Question 7 */}
            <fieldset className="space-y-3">
              <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                7. ¿Se tomó la muestra de hemoglobina?
              </legend>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                {(
                  [
                    { value: 'si', label: 'Sí' },
                    { value: 'no', label: 'No' },
                  ] as const
                ).map((option) => {
                  const isChecked = seTomoHemoglobina === option.value;
                  return (
                    <label
                      key={option.value}
                      className="inline-flex items-center gap-3 cursor-pointer select-none group"
                    >
                      <input
                        type="radio"
                        name="se_tomo_hemoglobina"
                        value={option.value}
                        checked={isChecked}
                        onChange={() => {
                          setSeTomoHemoglobina(option.value);
                          if (option.value === 'si') {
                            setMotivoNoToma(null);
                            setMotivoNoTomaOtro('');
                          } else {
                            setHemoglobinaObservada('');
                          }
                        }}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          isChecked
                            ? 'border-[#000077] bg-[#000077]/5'
                            : 'border-[#4D4D51]/45 group-hover:border-[#1367FF]'
                        }`}
                      >
                        {isChecked && (
                          <span className="w-3 h-3 rounded-full bg-[#FC7000]" />
                        )}
                      </span>
                      <span
                        className={`text-sm sm:text-base font-medium ${
                          isChecked
                            ? 'text-[#000077] font-semibold'
                            : 'text-[#4D4D51]'
                        }`}
                      >
                        {option.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Question 8 (disabled & shaded when Q7 is Sí) */}
            <fieldset
              disabled={q8Disabled}
              className={`space-y-3 rounded-xl transition-all ${
                q8Disabled
                  ? 'bg-[#4D4D51]/10 border border-[#4D4D51]/15 p-4 opacity-55 select-none cursor-not-allowed'
                  : ''
              }`}
            >
              <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                8. Motivo por el que no se tomó
              </legend>

              <div className="flex flex-col gap-3 pt-1">
                {(
                  [
                    {
                      value: 'no_acepto',
                      label: 'La persona o el apoderado no aceptó',
                    },
                    { value: 'no_posible', label: 'No fue posible tomarla' },
                    { value: 'otro', label: 'Otro' },
                  ] as const
                ).map((option) => {
                  const isChecked = motivoNoToma === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`inline-flex items-center gap-3 select-none group ${
                        q8Disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                      }`}
                    >
                      <input
                        type="radio"
                        name="motivo_no_toma"
                        value={option.value}
                        disabled={q8Disabled}
                        checked={isChecked}
                        onChange={() => {
                          setMotivoNoToma(option.value);
                          if (option.value !== 'otro') {
                            setMotivoNoTomaOtro('');
                          }
                        }}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isChecked
                            ? 'border-[#000077] bg-[#000077]/5'
                            : q8Disabled
                              ? 'border-[#4D4D51]/35 bg-[#4D4D51]/10'
                              : 'border-[#4D4D51]/45 group-hover:border-[#1367FF]'
                        }`}
                      >
                        {isChecked && (
                          <span className="w-3 h-3 rounded-full bg-[#FC7000]" />
                        )}
                      </span>
                      <span
                        className={`text-sm sm:text-base font-medium ${
                          isChecked
                            ? 'text-[#000077] font-semibold'
                            : 'text-[#4D4D51]'
                        }`}
                      >
                        {option.label}
                      </span>
                    </label>
                  );
                })}

                {!q8Disabled && motivoNoToma === 'otro' && (
                  <div className="pl-9 max-w-md pt-1">
                    <input
                      type="text"
                      name="motivo_no_toma_otro"
                      value={motivoNoTomaOtro}
                      onChange={(e) => setMotivoNoTomaOtro(e.target.value)}
                      placeholder="Especifique el motivo..."
                      className="w-full h-10 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] placeholder:text-[#4D4D51]/55 transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                    />
                  </div>
                )}
              </div>
            </fieldset>

            {/* Questions 9 & 10 (only enabled when Q7 is Sí) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div
                className={`space-y-2 rounded-xl transition-all ${
                  !q9Enabled
                    ? 'bg-[#4D4D51]/10 border border-[#4D4D51]/15 p-4 opacity-55 select-none'
                    : ''
                }`}
              >
                <label
                  htmlFor="hemoglobina-observada"
                  className="block text-sm font-semibold text-[#000077]"
                >
                  9. Hemoglobina observada (g/dL), valor del equipo sin ajuste
                </label>
                <input
                  id="hemoglobina-observada"
                  name="hemoglobina_observada"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min="0"
                  disabled={!q9Enabled}
                  value={hemoglobinaObservada}
                  onChange={(e) => setHemoglobinaObservada(e.target.value)}
                  placeholder={q9Enabled ? 'Ej. 13.5' : 'Disponible si Q7 es Sí'}
                  className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] placeholder:text-[#4D4D51]/50 transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20 disabled:bg-[#4D4D51]/10 disabled:text-[#4D4D51]/55 disabled:cursor-not-allowed"
                />
              </div>

              <div
                className={`space-y-2 rounded-xl transition-all ${
                  !q9Enabled
                    ? 'bg-[#4D4D51]/10 border border-[#4D4D51]/15 p-4 opacity-55 select-none'
                    : ''
                }`}
              >
                <label
                  htmlFor="hemoglobina-ajustada"
                  className="block text-sm font-semibold text-[#000077]"
                >
                  10. Hemoglobina ajustada por altitud (g/dL)
                </label>
                <input
                  id="hemoglobina-ajustada"
                  name="hemoglobina_ajustada"
                  type="text"
                  readOnly
                  value={hemoglobinaAjustada}
                  placeholder="Se calcula automáticamente"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                />
              </div>
            </div>

            {/* Question 11 (automatic based on Q10) */}
            <fieldset
              disabled={!q9Enabled}
              className={`space-y-3 rounded-xl transition-all ${
                !q9Enabled
                  ? 'bg-[#4D4D51]/10 border border-[#4D4D51]/15 p-4 opacity-55 select-none cursor-not-allowed'
                  : 'bg-[#000077]/[0.02] border border-[#000077]/10 p-4'
              }`}
            >
              <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                11. Clasificación de la anemia según la hemoglobina ajustada y la edad y el sexo
              </legend>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
                {(
                  [
                    { value: 'sin_anemia', label: 'Sin Anemia' },
                    { value: 'anemia_leve', label: 'Anemia leve' },
                    { value: 'anemia_moderada', label: 'Anemia moderada' },
                    { value: 'anemia_severa', label: 'Anemia severa' },
                  ] as const
                ).map((option) => {
                  const isChecked = clasificacionAnemia === option.value;
                  return (
                    <label
                      key={option.value}
                      className="inline-flex items-center gap-3 select-none cursor-default"
                    >
                      <input
                        type="radio"
                        name="clasificacion_anemia"
                        value={option.value}
                        checked={isChecked}
                        disabled
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isChecked
                            ? 'border-[#000077] bg-[#000077]/5'
                            : 'border-[#4D4D51]/35 bg-[#4D4D51]/5'
                        }`}
                      >
                        {isChecked && (
                          <span className="w-3 h-3 rounded-full bg-[#FC7000]" />
                        )}
                      </span>
                      <span
                        className={`text-sm sm:text-base font-medium ${
                          isChecked
                            ? 'text-[#000077] font-semibold'
                            : 'text-[#4D4D51]/75'
                        }`}
                      >
                        {option.label}
                      </span>
                    </label>
                  );
                })}
              </div>
              <p role="status" className="text-sm text-[#000077]">
                {clasificacionAnemia === null
                  ? 'La clasificación se calcula automáticamente con la hemoglobina observada de la pregunta 9.'
                  : showPcrFerritina
                    ? '↓ Continúe con la pregunta 12: PCR y ferritina.'
                    : '↓ Continúe con la pregunta 16: acción realizada.'}
              </p>
            </fieldset>
          </section>

          {/* PROTEÍNA C REACTIVA (PCR) Y FERRITINA (only when Q11 is not Sin Anemia) */}
          {showPcrFerritina && (
            <section
              ref={nextSection}
              aria-labelledby="pcr-ferritina-heading"
              className="space-y-5 pt-2"
            >
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
                <span
                  className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0"
                  aria-hidden="true"
                />
                <h3
                  id="pcr-ferritina-heading"
                  className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]"
                >
                  PROTEÍNA C REACTIVA (PCR) Y FERRITINA
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Question 12 */}
                <div className="space-y-2">
                  <label
                    htmlFor="pcr-resultado"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    12. Resultado de proteína C reactiva (mg/L)
                  </label>
                  <input
                    id="pcr-resultado"
                    name="pcr_resultado"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    value={pcrResultado}
                    onChange={(e) => setPcrResultado(e.target.value)}
                    placeholder="Ej. 3.2"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] placeholder:text-[#4D4D51]/50 transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                  />
                </div>

                {/* Question 13 */}
                <div className="space-y-2">
                  <label
                    htmlFor="pcr-clasificacion"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    13. Clasificación de la PCR
                  </label>
                  <input
                    id="pcr-clasificacion"
                    name="pcr_clasificacion"
                    type="text"
                    readOnly
                    value={clasificacionPcr}
                    placeholder="Se calcula automáticamente"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                  />
                </div>

                {/* Question 14 */}
                <div className="space-y-2">
                  <label
                    htmlFor="ferritina-resultado"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    14. Resultado de ferritina (µg/L)
                  </label>
                  <input
                    id="ferritina-resultado"
                    name="ferritina_resultado"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    value={ferritinaResultado}
                    onChange={(e) => setFerritinaResultado(e.target.value)}
                    placeholder="Ej. 22.0"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] placeholder:text-[#4D4D51]/50 transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                  />
                </div>

                {/* Question 15 */}
                <div className="space-y-2">
                  <label
                    htmlFor="ferritina-clasificacion"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    15. Clasificación de la ferritina
                  </label>
                  <input
                    id="ferritina-clasificacion"
                    name="ferritina_clasificacion"
                    type="text"
                    readOnly
                    value={clasificacionFerritina}
                    placeholder="Se calcula automáticamente"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                  />
                </div>
              </div>
            </section>
          )}

          {/* ACCIÓN SEGÚN EL RESULTADO */}
          {clasificacionAnemia !== null && (
            <section
              ref={showPcrFerritina ? undefined : nextSection}
              aria-labelledby="accion-resultado-heading"
              className="space-y-5 pt-2"
            >
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
                <span
                  className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0"
                  aria-hidden="true"
                />
                <h3
                  id="accion-resultado-heading"
                  className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]"
                >
                  ACCIÓN SEGÚN EL RESULTADO
                </h3>
              </div>

              {/* Question 16 (only if Sin Anemia — checkboxes, multi-select) */}
              {clasificacionAnemia === 'sin_anemia' && (
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    16. Sin anemia: acción realizada
                  </legend>

                  <div className="flex flex-col gap-3 pt-1">
                    {(
                      [
                        {
                          value: 'suplementacion_preventiva',
                          label:
                            'Se orientó iniciar o continuar la suplementación preventiva en el establecimiento, según la edad',
                        },
                        {
                          value: 'repetir_prueba_3m',
                          label:
                            'Se orientó al adolescente o su apoderado para que repita la prueba de hemoglobina en los próximos 3 meses',
                        },
                      ] as const
                    ).map((option) => {
                      const isChecked = accionSinAnemia.includes(option.value);
                      return (
                        <label
                          key={option.value}
                          className="inline-flex items-start gap-3 cursor-pointer select-none group"
                        >
                          <input
                            type="checkbox"
                            name="accion_sin_anemia"
                            value={option.value}
                            checked={isChecked}
                            onChange={() =>
                              toggleAccionSinAnemia(option.value)
                            }
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                              isChecked
                                ? 'border-[#000077] bg-[#000077] text-white'
                                : 'border-[#4D4D51]/45 bg-white group-hover:border-[#1367FF]'
                            }`}
                          >
                            {isChecked && (
                              <Check className="w-4 h-4 stroke-[3]" />
                            )}
                          </span>
                          <span
                            className={`text-sm sm:text-base font-medium leading-snug ${
                              isChecked
                                ? 'text-[#000077] font-semibold'
                                : 'text-[#4D4D51]'
                            }`}
                          >
                            {option.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {/* Question 17 (only if Anemia leve or Anemia moderada — radio) */}
              {(clasificacionAnemia === 'anemia_leve' ||
                clasificacionAnemia === 'anemia_moderada') && (
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    17. Anemia leve o moderada: acción realizada
                  </legend>

                  <div className="flex flex-col gap-3 pt-1">
                    {(
                      [
                        {
                          value: 'derivacion',
                          label:
                            'Derivación al establecimiento de salud, con seguimiento hasta confirmar su asistencia',
                        },
                        {
                          value: 'rechazo',
                          label:
                            'La persona o el apoderado rechazó la derivación',
                        },
                      ] as const
                    ).map((option) => {
                      const isChecked = accionLeveModerada === option.value;
                      return (
                        <label
                          key={option.value}
                          className="inline-flex items-start gap-3 cursor-pointer select-none group"
                        >
                          <input
                            type="radio"
                            name="accion_leve_moderada"
                            value={option.value}
                            checked={isChecked}
                            onChange={() =>
                              setAccionLeveModerada(option.value)
                            }
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                              isChecked
                                ? 'border-[#000077] bg-[#000077]/5'
                                : 'border-[#4D4D51]/45 group-hover:border-[#1367FF]'
                            }`}
                          >
                            {isChecked && (
                              <span className="w-3 h-3 rounded-full bg-[#FC7000]" />
                            )}
                          </span>
                          <span
                            className={`text-sm sm:text-base font-medium leading-snug ${
                              isChecked
                                ? 'text-[#000077] font-semibold'
                                : 'text-[#4D4D51]'
                            }`}
                          >
                            {option.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {/* Question 18 (only if Anemia severa — radio) */}
              {clasificacionAnemia === 'anemia_severa' && (
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    18. Anemia severa: acción realizada
                  </legend>

                  <div className="flex flex-col gap-3 pt-1">
                    {(
                      [
                        {
                          value: 'referencia',
                          label:
                            'Referencia inmediata a un establecimiento de mayor capacidad resolutiva',
                        },
                        {
                          value: 'rechazo',
                          label:
                            'La persona o el apoderado rechazó la referencia',
                        },
                      ] as const
                    ).map((option) => {
                      const isChecked = accionSevera === option.value;
                      return (
                        <label
                          key={option.value}
                          className="inline-flex items-start gap-3 cursor-pointer select-none group"
                        >
                          <input
                            type="radio"
                            name="accion_severa"
                            value={option.value}
                            checked={isChecked}
                            onChange={() => setAccionSevera(option.value)}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                              isChecked
                                ? 'border-[#000077] bg-[#000077]/5'
                                : 'border-[#4D4D51]/45 group-hover:border-[#1367FF]'
                            }`}
                          >
                            {isChecked && (
                              <span className="w-3 h-3 rounded-full bg-[#FC7000]" />
                            )}
                          </span>
                          <span
                            className={`text-sm sm:text-base font-medium leading-snug ${
                              isChecked
                                ? 'text-[#000077] font-semibold'
                                : 'text-[#4D4D51]'
                            }`}
                          >
                            {option.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}
            </section>
          )}
        </div>
      </form>
    </div>
  );
}
