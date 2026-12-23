import { useEffect, useState } from 'react';
import AccionSegunResultado, { type ClasificacionAnemia } from './AccionSegunResultado';
import CierreDerivacion from './CierreDerivacion';
import DetectaFichaHeaderActions from './DetectaFichaHeaderActions';
import {
  calcularHemoglobinaAjustada,
  mensajeAjusteAltitudNoDisponible,
} from './hemoglobinaAltitud';

interface FichaAnemiaAdolescentesProps {
  participantName?: string;
  participantAge?: number | null;
  altitudeMsnm: number | null;
  onBack: () => void;
  onGoToGestionaAnemia: () => void;
  showSaveButton?: boolean;
}

export default function FichaAnemiaAdolescentes({
  participantName,
  participantAge,
  altitudeMsnm,
  onBack,
  onGoToGestionaAnemia,
  showSaveButton = false,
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
  const [triajeValues, setTriajeValues] = useState<Record<string, string>>({});
  const [seTomaronPcrFerritina, setSeTomaronPcrFerritina] = useState<
    'si' | 'no' | null
  >(null);
  const [motivoNoTomaPcrFerritina, setMotivoNoTomaPcrFerritina] = useState<
    'no_acepto' | 'no_posible' | 'otro' | null
  >(null);

  const q8Disabled = seTomoHemoglobina !== 'no';
  const q9Enabled = seTomoHemoglobina === 'si';

  const parsedObservedHb =
    q9Enabled && hemoglobinaObservada.trim() !== ''
      ? Number(hemoglobinaObservada)
      : Number.NaN;
  const adjustedHbValue =
    q9Enabled && Number.isFinite(parsedObservedHb)
      ? calcularHemoglobinaAjustada(parsedObservedHb, altitudeMsnm)
      : null;
  const hemoglobinaAjustada =
    adjustedHbValue !== null ? adjustedHbValue.toFixed(1) : '';
  const mensajeAjusteAltitud =
    q9Enabled &&
    hemoglobinaObservada.trim() !== '' &&
    hemoglobinaAjustada === ''
      ? mensajeAjusteAltitudNoDisponible(altitudeMsnm)
      : '';
  // Demo thresholds use the value displayed in question 10.
  let clasificacionAnemia: ClasificacionAnemia | null = null;
  if (hemoglobinaAjustada !== '') {
    const hb = Number(hemoglobinaAjustada);
    if (hb < 9) clasificacionAnemia = 'anemia_severa';
    else if (hb > 12) clasificacionAnemia = 'sin_anemia';
    else clasificacionAnemia = 'anemia_moderada';
  }
  const requierePcrFerritina =
    clasificacionAnemia !== null && clasificacionAnemia !== 'sin_anemia';

  useEffect(() => {
    if (!requierePcrFerritina) {
      setSeTomaronPcrFerritina(null);
      setMotivoNoTomaPcrFerritina(null);
    }
  }, [requierePcrFerritina]);

  return (
    <div className="py-6 w-full max-w-3xl">
      <DetectaFichaHeaderActions
        onBack={onBack}
        showSaveButton={showSaveButton}
      />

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
                    type="text"
                    inputMode="decimal"
                    pattern="[0-9]*[.,]?[0-9]*"
                    value={triajeValues[field.name] ?? ''}
                    onChange={(event) => {
                      const nextValue = event.target.value;
                      if (/^\d*([.,]\d*)?$/.test(nextValue)) {
                        setTriajeValues((current) => ({
                          ...current,
                          [field.name]: nextValue,
                        }));
                      }
                    }}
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

            {/* Question 8 is available only when Q7 is No */}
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

            {seTomoHemoglobina === 'no' && (
              <p
                data-testid="warning-hemoglobina-pendiente-adolescentes"
                role="alert"
                className="rounded-lg border border-[#FC7000]/30 bg-[#FC7000]/10 px-4 py-3 text-sm font-semibold text-[#8A3D00]"
              >
                Pendiente: falta prueba de hemoglobina
              </p>
            )}

            {seTomoHemoglobina !== 'no' && (
              <>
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
                {mensajeAjusteAltitud && (
                  <p className="text-xs text-[#4D4D51]" role="status">
                    {mensajeAjusteAltitud}
                  </p>
                )}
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
                        readOnly
                        disabled={!q9Enabled}
                        tabIndex={-1}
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
                </fieldset>
              </>
            )}
          </section>
          {seTomoHemoglobina !== 'no' && (
            <>
              {requierePcrFerritina && (
                <PcrFerritina
                  seTomaron={seTomaronPcrFerritina}
                  onSeTomaronChange={(value) => {
                    setSeTomaronPcrFerritina(value);
                    if (value === 'si') {
                      setMotivoNoTomaPcrFerritina(null);
                    }
                  }}
                  motivoNoToma={motivoNoTomaPcrFerritina}
                  onMotivoNoTomaChange={setMotivoNoTomaPcrFerritina}
                />
              )}
              {clasificacionAnemia !== null &&
                (!requierePcrFerritina || seTomaronPcrFerritina === 'si') && (
                  <>
                    <AccionSegunResultado
                      clasificacion={clasificacionAnemia}
                    />
                    <CierreDerivacion
                      onGoToGestionaAnemia={onGoToGestionaAnemia}
                    />
                  </>
                )}
            </>
          )}
        </div>
      </form>
    </div>
  );
}

function PcrFerritina({
  seTomaron,
  onSeTomaronChange,
  motivoNoToma,
  onMotivoNoTomaChange,
}: {
  seTomaron: 'si' | 'no' | null;
  onSeTomaronChange: (value: 'si' | 'no') => void;
  motivoNoToma: 'no_acepto' | 'no_posible' | 'otro' | null;
  onMotivoNoTomaChange: (
    value: 'no_acepto' | 'no_posible' | 'otro',
  ) => void;
}) {
  const [resultado, setResultado] = useState('');
  const [resultadoFerritina, setResultadoFerritina] = useState('');
  const pcr = resultado === '' ? NaN : Number(resultado);
  const clasificacion = !Number.isFinite(pcr) || pcr < 0 || pcr === 5
    ? ''
    : pcr < 5 ? 'Sin inflamación' : 'Con inflamación';
  const ferritina = resultadoFerritina === '' ? NaN : Number(resultadoFerritina);
  const sinCriterio = clasificacion === 'Sin inflamación' && ferritina === 15;
  let clasificacionFerritina = '';
  if (clasificacion && Number.isFinite(ferritina) && ferritina >= 0 && !sinCriterio) {
    // Demo only: confirm the direction of the inflammation cutoff before clinical use.
    const deficiencia = clasificacion === 'Sin inflamación'
      ? ferritina < 15
      : ferritina >= 70;
    clasificacionFerritina = deficiencia
      ? 'Con deficiencia de hierro'
      : 'Sin deficiencia de hierro';
  }

  return (
    <section aria-labelledby="pcr-heading" className="space-y-5 pt-2">
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
        <span className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0" aria-hidden="true" />
        <h3 id="pcr-heading" className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]">
          PROTEÍNA C REACTIVA (PCR) Y FERRITINA
        </h3>
      </div>
      <fieldset className="space-y-3">
        <legend className="text-sm sm:text-base font-semibold text-[#000077]">
          12. ¿Se tomó la muestra de PCR y ferritina?
        </legend>
        <div className="flex flex-wrap items-center gap-6">
          {[
            { value: 'si', label: 'Sí' },
            { value: 'no', label: 'No' },
          ].map((option) => (
            <label
              key={option.value}
              className="inline-flex items-center gap-2.5 cursor-pointer"
            >
              <input
                type="radio"
                name="se_tomo_pcr_ferritina"
                value={option.value}
                checked={seTomaron === option.value}
                onChange={() =>
                  onSeTomaronChange(option.value as 'si' | 'no')
                }
                className="w-5 h-5 accent-[#FC7000]"
              />
              <span className="text-sm sm:text-base text-[#4D4D51]">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {seTomaron === 'no' && (
        <>
          <fieldset className="space-y-3">
            <legend className="text-sm sm:text-base font-semibold text-[#000077]">
              13. ¿Motivo por el que no se tomó?
            </legend>
            <div className="flex flex-col gap-3">
              {[
                {
                  value: 'no_acepto',
                  label: 'La persona o el apoderado no aceptó',
                },
                { value: 'no_posible', label: 'No fue posible tomarla' },
                { value: 'otro', label: 'Otro' },
              ].map((option) => (
                <label
                  key={option.value}
                  className="inline-flex items-center gap-2.5 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="motivo_no_toma_pcr_ferritina"
                    value={option.value}
                    checked={motivoNoToma === option.value}
                    onChange={() =>
                      onMotivoNoTomaChange(
                        option.value as 'no_acepto' | 'no_posible' | 'otro',
                      )
                    }
                    className="w-5 h-5 accent-[#FC7000]"
                  />
                  <span className="text-sm sm:text-base text-[#4D4D51]">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p
            data-testid="warning-pcr-ferritina-pendiente-adolescentes"
            role="alert"
            className="rounded-lg border border-[#FC7000]/30 bg-[#FC7000]/10 px-4 py-3 text-sm font-semibold text-[#8A3D00]"
          >
            Pendiente: Falta PCR / Ferritina
          </p>
        </>
      )}

      {seTomaron === 'si' && (
      <div className="grid grid-cols-1 md:grid-cols-2 items-end gap-5">
        <div className="space-y-2">
          <label htmlFor="resultado-pcr" className="block text-sm font-semibold text-[#000077]">
            14. Resultado de proteína C reactiva (mg/L)
          </label>
          <input
            id="resultado-pcr"
            name="resultado_pcr"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={resultado}
            onChange={(event) => setResultado(event.target.value)}
            className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="clasificacion-pcr" className="block text-sm font-semibold text-[#000077]">
            15. Clasificación de la PCR
          </label>
          <input
            id="clasificacion-pcr"
            name="clasificacion_pcr"
            readOnly
            value={clasificacion}
            placeholder={pcr === 5 ? 'Sin clasificación para 5 mg/L' : 'Se calcula automáticamente'}
            className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/70 cursor-default"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="resultado-ferritina" className="block text-sm font-semibold text-[#000077]">
            16. Resultado de ferritina (µg/L)
          </label>
          <input
            id="resultado-ferritina"
            name="resultado_ferritina"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={resultadoFerritina}
            onChange={(event) => setResultadoFerritina(event.target.value)}
            className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="clasificacion-ferritina" className="block text-sm font-semibold text-[#000077]">
            17. Clasificación de la ferritina
          </label>
          <input
            id="clasificacion-ferritina"
            name="clasificacion_ferritina"
            readOnly
            value={clasificacionFerritina}
            placeholder={sinCriterio ? 'Sin clasificación para 15 µg/L' : 'Se calcula automáticamente'}
            className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/70 cursor-default"
          />
        </div>
      </div>
      )}
    </section>
  );
}
