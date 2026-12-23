import { useEffect, useState } from 'react';
import { useListEstablecimientos } from '@workspace/api-client-react';
import CierreFaseButton from './CierreFaseButton';
import DetectaFichaHeaderActions from './DetectaFichaHeaderActions';
import {
  calcularHemoglobinaAjustada,
  mensajeAjusteAltitudNoDisponible,
} from './hemoglobinaAltitud';
import PcrFerritinaCollectionGate, {
  type PcrFerritinaCollectionAnswer,
  type PcrFerritinaCollectionReason,
} from './PcrFerritinaCollectionGate';

export default function FichaAnemiaNinosTresACuatro({
  participantName,
  participantAge,
  altitudeMsnm,
  onContinueAcompanaAnemia,
  onGoToGestionaAnemia,
  onBack,
  showSaveButton = false,
  ageBand = '3-4',
}: {
  participantName?: string;
  participantAge?: number | null;
  altitudeMsnm: number | null;
  onContinueAcompanaAnemia: () => void;
  onGoToGestionaAnemia?: () => void;
  onBack: () => void;
  showSaveButton?: boolean;
  ageBand?: '3-4' | '5-11';
}) {
  const { data: establecimientos = [] } = useListEstablecimientos();
  const [suplementoHierro, setSuplementoHierro] = useState('');
  const [diagnosticoPrevioAnemia, setDiagnosticoPrevioAnemia] = useState('');
  const [triaje, setTriaje] = useState<Record<string, string>>({});
  const [seTomoHemoglobina, setSeTomoHemoglobina] = useState('');
  const [motivoNoTomaHemoglobina, setMotivoNoTomaHemoglobina] = useState('');
  const [hemoglobinaObservada, setHemoglobinaObservada] = useState('');
  const [proteinaCReactiva, setProteinaCReactiva] = useState('');
  const [ferritina, setFerritina] = useState('');
  const [seTomaronPcrFerritina, setSeTomaronPcrFerritina] =
    useState<PcrFerritinaCollectionAnswer>(null);
  const [motivoNoTomaPcrFerritina, setMotivoNoTomaPcrFerritina] =
    useState<PcrFerritinaCollectionReason>(null);
  const [accionesSinAnemia, setAccionesSinAnemia] = useState<string[]>([]);
  const [accionConAnemia, setAccionConAnemia] = useState('');
  const [accionAnemiaSevera, setAccionAnemiaSevera] = useState('');
  const [respuestasCierre, setRespuestasCierre] = useState<
    Record<number, string>
  >({});
  const [derivacion, setDerivacion] = useState('');
  const [establecimientoDerivacion, setEstablecimientoDerivacion] =
    useState('');
  const [responsableDerivacion, setResponsableDerivacion] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const valorHbObservada =
    hemoglobinaObservada.trim() === ''
      ? Number.NaN
      : Number(hemoglobinaObservada.replace(',', '.'));
  const hemoglobinaAjustadaValor =
    seTomoHemoglobina === 'si' && Number.isFinite(valorHbObservada)
      ? calcularHemoglobinaAjustada(valorHbObservada, altitudeMsnm)
      : null;
  const hemoglobinaAjustada =
    hemoglobinaAjustadaValor !== null
      ? hemoglobinaAjustadaValor.toFixed(1)
      : '';
  const clasificacionAnemia =
    hemoglobinaAjustadaValor === null
      ? ''
      : clasificarAnemiaNinos(hemoglobinaAjustadaValor, ageBand);
  const valorPcr =
    proteinaCReactiva.trim() === ''
      ? Number.NaN
      : Number(proteinaCReactiva.replace(',', '.'));
  const clasificacionPcr = Number.isFinite(valorPcr)
    ? valorPcr <= 5
      ? 'Sin inflamación'
      : 'Con inflamación'
    : '';
  const valorFerritina =
    ferritina.trim() === '' ? Number.NaN : Number(ferritina.replace(',', '.'));
  const corteFerritinaSinDeficiencia =
    ageBand === '5-11'
      ? clasificacionPcr === 'Sin inflamación'
        ? 15
        : 70
      : clasificacionPcr === 'Sin inflamación'
        ? 12
        : 30;
  const clasificacionFerritina =
    clasificacionPcr !== '' && Number.isFinite(valorFerritina)
      ? valorFerritina >= corteFerritinaSinDeficiencia
        ? 'Sin deficiencia de hierro'
        : 'Deficiencia de hierro'
      : '';
  const mostrarPcrFerritina =
    clasificacionAnemia !== '' && clasificacionAnemia !== 'Sin anemia';
  const puedeContinuarDespuesPcr =
    !mostrarPcrFerritina || seTomaronPcrFerritina === 'si';
  const mostrarAccionAnemia =
    clasificacionAnemia === 'Anemia leve' ||
    clasificacionAnemia === 'Anemia moderada';
  const mensajeAjusteAltitud =
    seTomoHemoglobina === 'si' &&
    hemoglobinaObservada.trim() !== '' &&
    hemoglobinaAjustada === ''
      ? mensajeAjusteAltitudNoDisponible(altitudeMsnm)
      : '';
  useEffect(() => {
    if (!mostrarPcrFerritina) {
      setSeTomaronPcrFerritina(null);
      setMotivoNoTomaPcrFerritina(null);
      setProteinaCReactiva('');
      setFerritina('');
    }
  }, [mostrarPcrFerritina]);

  return (
    <div className="py-6 w-full max-w-3xl">
      <DetectaFichaHeaderActions
        onBack={onBack}
        showSaveButton={showSaveButton}
      />

      <section className="bg-white rounded-2xl border border-[#000077]/14 shadow-[0_8px_30px_-14px_rgba(0,0,119,0.12)] overflow-hidden">
        <div
          className="h-1.5 w-full bg-gradient-to-r from-white via-[#FFAD5F] to-[#FC7000]"
          aria-hidden="true"
        />
        <div className="px-6 sm:px-8 py-6 sm:py-8 border-b border-[#000077]/10 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wider uppercase bg-[#FC7000]/12 text-[#FC7000] border border-[#FC7000]/25">
              ETAPA: DETECTA
            </span>
            <h2 className="font-[Montserrat] text-lg sm:text-xl font-bold tracking-tight text-[#000077]">
              {ageBand === '5-11'
                ? 'Ficha de anemia · Niños entre 5 y 11 años'
                : 'Ficha de anemia · Niños de 3 y 4 años'}
            </h2>
          </div>
          {(participantName || participantAge !== undefined) && (
            <div className="text-sm text-[#000077] bg-[#000077]/[0.03] border border-[#000077]/10 rounded-lg px-3.5 py-2">
              {participantName && (
                <div className="font-semibold">{participantName}</div>
              )}
              {participantAge !== null && participantAge !== undefined && (
                <div className="text-xs text-[#4D4D51]/80">
                  {participantAge} {participantAge === 1 ? 'año' : 'años'}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="p-6 sm:p-8 space-y-7">
          <section
            aria-labelledby="antecedentes-ninos-tres-cuatro-heading"
            className="space-y-5"
          >
            <SectionHeading id="antecedentes-ninos-tres-cuatro-heading">
              ANTECEDENTES
            </SectionHeading>
            <PreguntaAntecedenteTresACuatro
              numero={1}
              pregunta="¿Recibe suplemento de hierro o micronutrientes?"
              valor={suplementoHierro}
              onChange={setSuplementoHierro}
            />
            <PreguntaAntecedenteTresACuatro
              numero={2}
              pregunta="¿Le han dicho antes que tiene anemia?"
              valor={diagnosticoPrevioAnemia}
              onChange={setDiagnosticoPrevioAnemia}
              incluyeNoSabe
            />
          </section>

          <section
            aria-labelledby="triaje-ninos-tres-cuatro-heading"
            className="space-y-5 pt-2"
          >
            <SectionHeading id="triaje-ninos-tres-cuatro-heading">
              TRIAJE
            </SectionHeading>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                { name: 'peso', label: '3. Peso (kg)', placeholder: 'Ej. 8.5' },
                { name: 'talla', label: '4. Talla (cm)', placeholder: 'Ej. 72.5' },
                {
                  name: 'temperatura',
                  label: '5. Temperatura (°C)',
                  placeholder: 'Ej. 36.5',
                },
                {
                  name: 'perimetro_abdominal',
                  label: '6. Perímetro abdominal (cm)',
                  placeholder: 'Ej. 45.5',
                },
              ].map((field) => (
                <CampoDecimalNinosTresACuatro
                  key={field.name}
                  id={`triaje-ninos-tres-cuatro-${field.name}`}
                  label={field.label}
                  value={triaje[field.name] ?? ''}
                  placeholder={field.placeholder}
                  onChange={(value) =>
                    setTriaje((current) => ({
                      ...current,
                      [field.name]: value,
                    }))
                  }
                />
              ))}
            </div>
          </section>

          <section
            aria-labelledby="hemoglobina-ninos-tres-cuatro-heading"
            className="space-y-5 pt-2"
          >
            <SectionHeading id="hemoglobina-ninos-tres-cuatro-heading">
              HEMOGLOBINA
            </SectionHeading>
            <fieldset className="space-y-3">
              <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                7. ¿Se tomó la muestra de hemoglobina?
              </legend>
              <div className="flex flex-wrap gap-x-6 gap-y-3">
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
                      name="muestra_hemoglobina_ninos_tres_cuatro"
                      value={option.value}
                      checked={seTomoHemoglobina === option.value}
                      onChange={() => {
                        setSeTomoHemoglobina(option.value);
                        setMotivoNoTomaHemoglobina('');
                        setHemoglobinaObservada('');
                      }}
                      className="w-5 h-5 accent-[#FC7000]"
                    />
                    <span className="text-sm sm:text-base text-[#4D4D51]">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {seTomoHemoglobina === 'no' && (
              <>
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    8. Motivo por el que no se tomó
                  </legend>
                  <div className="flex flex-col gap-3">
                    {[
                      'La persona o el apoderado no aceptó',
                      'No fue posible tomarla',
                      'Otro',
                    ].map((motivo) => (
                      <label
                        key={motivo}
                        className="inline-flex items-center gap-2.5 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="motivo_no_toma_hemoglobina_ninos_tres_cuatro"
                          value={motivo}
                          checked={motivoNoTomaHemoglobina === motivo}
                          onChange={() => setMotivoNoTomaHemoglobina(motivo)}
                          className="w-5 h-5 accent-[#FC7000]"
                        />
                        <span className="text-sm sm:text-base text-[#4D4D51]">
                          {motivo}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <p
                  data-testid={`warning-hemoglobina-pendiente-ninos-${ageBand === '5-11' ? 'cinco-once' : 'tres-cuatro'}`}
                  role="alert"
                  className="rounded-lg border border-[#FC7000]/30 bg-[#FC7000]/10 px-4 py-3 text-sm font-semibold text-[#8A3D00]"
                >
                  Pendiente: falta prueba de hemoglobina
                </p>
              </>
            )}

            {seTomoHemoglobina === 'si' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <CampoDecimalNinosTresACuatro
                    id="hemoglobina-observada-ninos-tres-cuatro"
                    label="9. Hemoglobina observada (g/dL), valor del equipo sin ajuste"
                    labelClassName="min-h-10 flex items-center text-sm font-semibold text-[#000077]"
                    value={hemoglobinaObservada}
                    placeholder="Ej. 12.5"
                    onChange={setHemoglobinaObservada}
                  />
                  <div className="space-y-2">
                    <label
                      htmlFor="hemoglobina-ajustada-ninos-tres-cuatro"
                      className="min-h-10 flex items-center text-[13px] leading-5 font-semibold text-[#000077]"
                    >
                      10. Hemoglobina ajustada por altitud (g/dL)
                    </label>
                    <input
                      id="hemoglobina-ajustada-ninos-tres-cuatro"
                      name="hemoglobina_ajustada_ninos_tres_cuatro"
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
                {hemoglobinaAjustadaValor !== null && (
                  <div className="space-y-2">
                    <label
                      htmlFor="clasificacion-anemia-ninos-tres-cuatro"
                      className="block text-sm font-semibold text-[#000077]"
                    >
                      11. Clasificación de la anemia según la hemoglobina ajustada y la edad
                    </label>
                    <input
                      id="clasificacion-anemia-ninos-tres-cuatro"
                      name="clasificacion_anemia_ninos_tres_cuatro"
                      type="text"
                      readOnly
                      value={clasificacionAnemia}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] focus:outline-none"
                    />
                  </div>
                )}
                {mostrarPcrFerritina && (
                  <section
                    aria-labelledby="pcr-ferritina-ninos-tres-cuatro-heading"
                    className="space-y-5 pt-2"
                  >
                    <SectionHeading id="pcr-ferritina-ninos-tres-cuatro-heading">
                      PROTEÍNA C REACTIVA (PCR) Y FERRITINA
                    </SectionHeading>

                    <PcrFerritinaCollectionGate
                      id="ninos-tres-cuatro"
                      questionNumber={12}
                      reasonNumber={13}
                      answer={seTomaronPcrFerritina}
                      onAnswerChange={(value) => {
                        setSeTomaronPcrFerritina(value);
                        setMotivoNoTomaPcrFerritina(null);
                        if (value === 'no') {
                          setProteinaCReactiva('');
                          setFerritina('');
                        }
                      }}
                      reason={motivoNoTomaPcrFerritina}
                      onReasonChange={setMotivoNoTomaPcrFerritina}
                    />

                    {seTomaronPcrFerritina === 'si' && (
                    <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <CampoDecimalNinosTresACuatro
                        id="resultado-pcr-ninos-tres-cuatro"
                        label="14. Resultado de proteína C reactiva (mg/L)"
                        value={proteinaCReactiva}
                        placeholder="Ej. 4.5"
                        onChange={setProteinaCReactiva}
                      />
                      <div className="space-y-2">
                        <label
                          htmlFor="clasificacion-pcr-ninos-tres-cuatro"
                          className="block text-sm font-semibold text-[#000077]"
                        >
                          15. Clasificación de la PCR
                        </label>
                        <input
                          id="clasificacion-pcr-ninos-tres-cuatro"
                          name="clasificacion_pcr_ninos_tres_cuatro"
                          type="text"
                          readOnly
                          value={clasificacionPcr}
                          placeholder="Se calcula automáticamente"
                          className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <CampoDecimalNinosTresACuatro
                        id="resultado-ferritina-ninos-tres-cuatro"
                        label="16. Resultado de ferritina (µg/L)"
                        value={ferritina}
                        placeholder="Ej. 15"
                        onChange={setFerritina}
                      />
                      <div className="space-y-2">
                        <label
                          htmlFor="clasificacion-ferritina-ninos-tres-cuatro"
                          className="block text-sm font-semibold text-[#000077]"
                        >
                          17. Clasificación de la ferritina
                        </label>
                        <input
                          id="clasificacion-ferritina-ninos-tres-cuatro"
                          name="clasificacion_ferritina_ninos_tres_cuatro"
                          type="text"
                          readOnly
                          value={clasificacionFerritina}
                          placeholder="Se calcula automáticamente"
                          className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                        />
                      </div>
                    </div>
                    </>
                    )}
                  </section>
                )}
              </>
            )}
          </section>
          {puedeContinuarDespuesPcr && clasificacionAnemia !== '' && (
            <section
              aria-labelledby="accion-anemia-ninos-tres-cuatro-heading"
              className="space-y-5 pt-2"
            >
              <SectionHeading id="accion-anemia-ninos-tres-cuatro-heading">
                ACCIÓN SEGÚN EL RESULTADO
              </SectionHeading>
              {clasificacionAnemia === 'Sin anemia' && (
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    18. Sin anemia: acción realizada
                  </legend>
                  <div className="flex flex-col gap-3">
                    {[
                      'Se orientó iniciar o continuar la suplementación preventiva en el establecimiento, según la edad',
                      'Se orientó a la gestante para que repita la prueba de hemoglobina en los próximos 3 meses',
                    ].map((accion) => (
                      <label
                        key={accion}
                        className="flex items-start gap-3 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          name="accion_ninos_tres_cuatro_sin_anemia"
                          value={accion}
                          checked={accionesSinAnemia.includes(accion)}
                          onChange={(event) =>
                            setAccionesSinAnemia((current) =>
                              event.target.checked
                                ? [...current, accion]
                                : current.filter((item) => item !== accion),
                            )
                          }
                          className="mt-0.5 w-5 h-5 shrink-0 accent-[#FC7000]"
                        />
                        <span className="text-sm sm:text-base leading-6 text-[#4D4D51]">
                          {accion}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              {mostrarAccionAnemia && (
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    19. Anemia leve, moderada o con anemia en menor de 6 meses: acción realizada
                  </legend>
                  <div className="flex flex-col gap-3">
                    {[
                      'Derivación al establecimiento de salud, con seguimiento hasta confirmar su asistencia',
                      'La persona o el apoderado rechazó la derivación',
                    ].map((accion) => (
                      <label
                        key={accion}
                        className="flex items-start gap-3 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="accion_ninos_tres_cuatro_anemia"
                          value={accion}
                          checked={accionConAnemia === accion}
                          onChange={() => setAccionConAnemia(accion)}
                          className="mt-0.5 w-5 h-5 shrink-0 accent-[#FC7000]"
                        />
                        <span className="text-sm sm:text-base leading-6 text-[#4D4D51]">
                          {accion}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              {clasificacionAnemia === 'Anemia severa' && (
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    20. Anemia severa: acción realizada
                  </legend>
                  <div className="flex flex-col gap-3">
                    {[
                      'Referencia inmediata a un establecimiento de mayor capacidad resolutiva',
                      'La persona o el apoderado rechazó la referencia',
                    ].map((accion) => (
                      <label
                        key={accion}
                        className="flex items-start gap-3 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="accion_ninos_tres_cuatro_anemia_severa"
                          value={accion}
                          checked={accionAnemiaSevera === accion}
                          onChange={() => setAccionAnemiaSevera(accion)}
                          className="mt-0.5 w-5 h-5 shrink-0 accent-[#FC7000]"
                        />
                        <span className="text-sm sm:text-base leading-6 text-[#4D4D51]">
                          {accion}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
            </section>
          )}

          {seTomoHemoglobina !== 'no' && puedeContinuarDespuesPcr && (
            <>
          <section
            aria-labelledby="cierre-ninos-tres-cuatro-heading"
            className="space-y-5 pt-2"
          >
            <SectionHeading id="cierre-ninos-tres-cuatro-heading">
              CIERRE
            </SectionHeading>
            <PreguntaCierreTresACuatro
              numero={21}
              pregunta="¿Se brindó consejería sobre alimentación, suplementación e higiene?"
              valor={respuestasCierre[21] ?? ''}
              onChange={(valor) =>
                setRespuestasCierre((current) => ({ ...current, 21: valor }))
              }
            />
            <PreguntaCierreTresACuatro
              numero={22}
              pregunta="¿Se entregó la constancia con el resultado?"
              valor={respuestasCierre[22] ?? ''}
              onChange={(valor) =>
                setRespuestasCierre((current) => ({ ...current, 22: valor }))
              }
            />
          </section>

          <section
            aria-labelledby="derivacion-ninos-tres-cuatro-heading"
            className="space-y-5 pt-2"
          >
            <SectionHeading id="derivacion-ninos-tres-cuatro-heading">
              DERIVACIÓN
            </SectionHeading>
            <fieldset className="space-y-3">
              <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                23. ¿Se derivó al menor a un establecimiento de salud?
              </legend>
              <div className="flex flex-col gap-3">
                {[
                  { value: 'si', label: 'Sí' },
                  { value: 'no', label: 'No' },
                  {
                    value: 'acompanamiento_sisa',
                    label: 'Continúa el acompañamiento con SISA',
                  },
                ].map((option) => (
                  <label
                    key={option.value}
                    className="inline-flex items-center gap-2.5 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="derivacion_ninos_tres_cuatro"
                      value={option.value}
                      checked={derivacion === option.value}
                      onChange={() => {
                        setDerivacion(option.value);
                        if (option.value === 'acompanamiento_sisa') {
                          onContinueAcompanaAnemia();
                        }
                      }}
                      className="w-5 h-5 accent-[#FC7000]"
                    />
                    <span className="text-sm sm:text-base text-[#4D4D51]">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {derivacion === 'si' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <label
                    htmlFor="establecimiento-derivacion-ninos-tres-cuatro"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    24. Nombre del establecimiento de salud al que se derivó
                  </label>
                  <select
                    id="establecimiento-derivacion-ninos-tres-cuatro"
                    name="establecimiento_derivacion_ninos_tres_cuatro"
                    value={establecimientoDerivacion}
                    onChange={(event) =>
                      setEstablecimientoDerivacion(event.target.value)
                    }
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                  >
                    <option value="" disabled>
                      Seleccionar establecimiento...
                    </option>
                    {establecimientos.map((item) => (
                      <option key={item.id} value={item.establecimiento}>
                        {item.establecimiento}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="responsable-establecimiento-ninos-tres-cuatro"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    25. Responsable del establecimiento de salud al que se derivó: apellidos, nombres y cargo
                  </label>
                  <input
                    id="responsable-establecimiento-ninos-tres-cuatro"
                    name="responsable_establecimiento_ninos_tres_cuatro"
                    type="text"
                    value={responsableDerivacion}
                    onChange={(event) =>
                      setResponsableDerivacion(event.target.value)
                    }
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                  />
                </div>
              </div>
            )}
            {derivacion === 'si' && ageBand === '3-4' && (
              <p
                data-testid="status-nino-tres-cuatro-derivado-eess"
                role="status"
                className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
              >
                Paciente derivado a EESS
              </p>
            )}
          </section>

          <section
            aria-labelledby="observaciones-ninos-tres-cuatro-heading"
            className="space-y-5 pt-2"
          >
            <SectionHeading id="observaciones-ninos-tres-cuatro-heading">
              OBSERVACIONES
            </SectionHeading>
            <div className="space-y-2">
              <label
                htmlFor="observaciones-ninos-tres-cuatro"
                className="block text-sm font-semibold text-[#000077]"
              >
                26. Observaciones
              </label>
              <textarea
                id="observaciones-ninos-tres-cuatro"
                name="observaciones_ninos_tres_cuatro"
                rows={4}
                value={observaciones}
                onChange={(event) => setObservaciones(event.target.value)}
                className="w-full px-3.5 py-3 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] resize-y focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
              />
              {derivacion === 'no' && observaciones.trim() !== '' && (
                <p className="text-sm font-semibold text-[#000077]" role="status">
                  Caso cerrado
                </p>
              )}
            </div>
          </section>
          <CierreFaseButton
            {...(ageBand === '3-4'
              ? {
                  label: 'Cierre Fase Detecta',
                  onClose: onGoToGestionaAnemia,
                }
              : {})}
          />
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function PreguntaCierreTresACuatro({
  numero,
  pregunta,
  valor,
  onChange,
}: {
  numero: number;
  pregunta: string;
  valor: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm sm:text-base font-semibold text-[#000077]">
        {numero}. {pregunta}
      </legend>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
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
              name={`cierre_ninos_tres_cuatro_${numero}`}
              value={option.value}
              checked={valor === option.value}
              onChange={() => onChange(option.value)}
              className="w-5 h-5 accent-[#FC7000]"
            />
            <span className="text-sm sm:text-base text-[#4D4D51]">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function clasificarAnemiaNinos(
  hemoglobinaAjustada: number,
  ageBand: '3-4' | '5-11',
): string {
  const cortes =
    ageBand === '5-11'
      ? { anemiaSevera: 8, sinAnemia: 11.5, anemiaLeve: 11 }
      : { anemiaSevera: 7, sinAnemia: 11, anemiaLeve: 10 };
  if (hemoglobinaAjustada < cortes.anemiaSevera) return 'Anemia severa';
  if (hemoglobinaAjustada >= cortes.sinAnemia) return 'Sin anemia';
  if (hemoglobinaAjustada >= cortes.anemiaLeve) return 'Anemia leve';
  return 'Anemia moderada';
}

function SectionHeading({ id, children }: { id: string; children: string }) {
  return (
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
      <span
        className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0"
        aria-hidden="true"
      />
      <h3
        id={id}
        className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]"
      >
        {children}
      </h3>
    </div>
  );
}

function PreguntaAntecedenteTresACuatro({
  numero,
  pregunta,
  valor,
  onChange,
  incluyeNoSabe = false,
}: {
  numero: number;
  pregunta: string;
  valor: string;
  onChange: (value: string) => void;
  incluyeNoSabe?: boolean;
}) {
  const opciones = incluyeNoSabe
    ? [
        { value: 'si', label: 'Sí' },
        { value: 'no', label: 'No' },
        { value: 'no_sabe', label: 'No sabe' },
      ]
    : [
        { value: 'si', label: 'Sí' },
        { value: 'no', label: 'No' },
      ];

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm sm:text-base font-semibold text-[#000077]">
        {numero}. {pregunta}
      </legend>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {opciones.map((opcion) => (
          <label
            key={opcion.value}
            className="inline-flex items-center gap-2.5 cursor-pointer"
          >
            <input
              type="radio"
              name={`antecedente_ninos_tres_cuatro_${numero}`}
              value={opcion.value}
              checked={valor === opcion.value}
              onChange={() => onChange(opcion.value)}
              className="w-5 h-5 accent-[#FC7000]"
            />
            <span className="text-sm sm:text-base text-[#4D4D51]">
              {opcion.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function CampoDecimalNinosTresACuatro({
  id,
  label,
  labelClassName = 'block text-sm font-semibold text-[#000077]',
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  labelClassName?: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        inputMode="decimal"
        pattern="[0-9]*[.,]?[0-9]*"
        value={value}
        placeholder={placeholder}
        onChange={(event) => {
          const nextValue = event.target.value;
          if (/^\d*([.,]\d*)?$/.test(nextValue)) {
            onChange(nextValue);
          }
        }}
        className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] placeholder:text-[#4D4D51]/50 transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
      />
    </div>
  );
}
