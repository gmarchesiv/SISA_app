import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetCasoByNumeroQueryKey,
  useUpdateCaso,
} from '@workspace/api-client-react';
import CierreDerivacionGestantes from './CierreDerivacionGestantes';
import DetectaFichaHeaderActions from './DetectaFichaHeaderActions';
import {
  calcularHemoglobinaAjustada,
  mensajeAjusteAltitudNoDisponible,
} from './hemoglobinaAltitud';
import PcrFerritinaCollectionGate, {
  type PcrFerritinaCollectionAnswer,
  type PcrFerritinaCollectionReason,
} from './PcrFerritinaCollectionGate';

export default function FichaAnemiaGestantes({
  participantName,
  participantAge,
  altitudeMsnm,
  numeroCaso,
  semanasGestacionInitial,
  onGestationalWeeksSaved,
  onBack,
  showSaveButton = false,
  onContinueAcompanaAnemia,
  onGoToGestionaAnemia,
}: {
  participantName?: string;
  participantAge?: number | null;
  altitudeMsnm: number | null;
  numeroCaso?: string;
  semanasGestacionInitial?: number | null;
  onGestationalWeeksSaved?: (weeks: number | null) => void;
  onBack: () => void;
  showSaveButton?: boolean;
  onContinueAcompanaAnemia: () => void;
  onGoToGestionaAnemia: () => void;
}) {
  const [semanasGestacion, setSemanasGestacion] = useState(
    semanasGestacionInitial === null || semanasGestacionInitial === undefined
      ? ''
      : String(semanasGestacionInitial),
  );
  const [errorGuardarSemanas, setErrorGuardarSemanas] = useState('');
  const updateCasoMutation = useUpdateCaso();
  const queryClient = useQueryClient();
  const [controlPrenatal, setControlPrenatal] = useState('');
  const [tomaSulfatoHierro, setTomaSulfatoHierro] = useState('');
  const [anemiaEnEmbarazo, setAnemiaEnEmbarazo] = useState('');
  const [peso, setPeso] = useState('');
  const [talla, setTalla] = useState('');
  const [temperatura, setTemperatura] = useState('');
  const [seTomoHemoglobina, setSeTomoHemoglobina] = useState('');
  const [motivoNoTomaHemoglobina, setMotivoNoTomaHemoglobina] = useState('');
  const [hemoglobinaObservada, setHemoglobinaObservada] = useState('');
  const [seTomaronPcrFerritina, setSeTomaronPcrFerritina] =
    useState<PcrFerritinaCollectionAnswer>(null);
  const [motivoNoTomaPcrFerritina, setMotivoNoTomaPcrFerritina] =
    useState<PcrFerritinaCollectionReason>(null);
  const [resultadoFerritina, setResultadoFerritina] = useState('');
  const [resultadoPcr, setResultadoPcr] = useState('');
  const semanas = semanasGestacion === '' ? Number.NaN : Number(semanasGestacion);
  const trimestre =
    !Number.isFinite(semanas) || semanas < 0 || !Number.isInteger(semanas)
      ? ''
      : semanas <= 12
        ? 'Primer trimestre'
        : semanas < 25
          ? 'Segundo trimestre'
          : 'Tercer trimestre';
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
  const hemoglobinaAjustadaNumero =
    hemoglobinaAjustada === '' ? null : Number(hemoglobinaAjustada);
  const mensajeAjusteAltitud =
    seTomoHemoglobina === 'si' &&
    hemoglobinaObservada.trim() !== '' &&
    hemoglobinaAjustada === ''
      ? mensajeAjusteAltitudNoDisponible(altitudeMsnm)
      : '';
  let clasificacionAnemia = '';
  if (trimestre && hemoglobinaAjustadaNumero !== null) {
    if (hemoglobinaAjustadaNumero < 7) {
      clasificacionAnemia = 'Anemia severa';
    } else if (trimestre === 'Segundo trimestre') {
      if (hemoglobinaAjustadaNumero >= 10.5) {
        clasificacionAnemia = 'Sin anemia';
      } else if (hemoglobinaAjustadaNumero >= 9.5) {
        clasificacionAnemia = 'Anemia leve';
      } else {
        clasificacionAnemia = 'Anemia moderada';
      }
    } else if (hemoglobinaAjustadaNumero >= 11) {
      clasificacionAnemia = 'Sin anemia';
    } else if (hemoglobinaAjustadaNumero >= 10) {
      clasificacionAnemia = 'Anemia leve';
    } else {
      clasificacionAnemia = 'Anemia moderada';
    }
  }
  const requierePcrFerritina =
    clasificacionAnemia !== '' && clasificacionAnemia !== 'Sin anemia';
  useEffect(() => {
    if (!requierePcrFerritina) {
      setSeTomaronPcrFerritina(null);
      setMotivoNoTomaPcrFerritina(null);
      setResultadoFerritina('');
      setResultadoPcr('');
    }
  }, [requierePcrFerritina]);

  const valorFerritina =
    resultadoFerritina.trim() === ''
      ? Number.NaN
      : Number(resultadoFerritina.replace(',', '.'));
  let clasificacionFerritina = '';
  if (trimestre === 'Primer trimestre' && Number.isFinite(valorFerritina)) {
    clasificacionFerritina =
      valorFerritina >= 15
        ? 'Sin deficiencia de hierro'
        : 'Deficiencia de hierro';
  } else if (
    trimestre === 'Segundo trimestre' ||
    trimestre === 'Tercer trimestre'
  ) {
    clasificacionFerritina = 'Sin corte definido en la norma';
  }
  const laboratoriosCompletos =
    seTomaronPcrFerritina === 'si' &&
    resultadoFerritina.trim() !== '' &&
    clasificacionFerritina !== '' &&
    resultadoPcr.trim() !== '';

  function guardarSemanasGestacion() {
    if (!numeroCaso) return;
    const semanasAGuardar =
      semanasGestacion.trim() === '' ? null : Number(semanasGestacion);
    if (
      semanasAGuardar !== null &&
      (!Number.isInteger(semanasAGuardar) || semanasAGuardar < 0)
    ) {
      setErrorGuardarSemanas('Ingrese un número entero de semanas válido.');
      return;
    }

    setErrorGuardarSemanas('');
    updateCasoMutation.mutate(
      {
        numeroCaso,
        data: { semanasGestacionDetecta: semanasAGuardar },
      },
      {
        onSuccess: (casoActualizado) => {
          onGestationalWeeksSaved?.(semanasAGuardar);
          queryClient.setQueryData(
            getGetCasoByNumeroQueryKey(casoActualizado.numeroCaso),
            casoActualizado,
          );
        },
        onError: () => {
          setErrorGuardarSemanas(
            'No se pudieron guardar las semanas de gestación. Intente nuevamente.',
          );
        },
      },
    );
  }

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
              Ficha de anemia · Gestantes
            </h2>
          </div>
          {participantName && (
            <div className="text-sm text-[#000077] bg-[#000077]/[0.03] border border-[#000077]/10 rounded-lg px-3.5 py-2">
              <div className="font-semibold">{participantName}</div>
              {participantAge !== null && participantAge !== undefined && (
                <div className="text-xs text-[#4D4D51]/80">
                  {participantAge} {participantAge === 1 ? 'año' : 'años'}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="p-6 sm:p-8 space-y-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label
                htmlFor="semanas-gestacion"
                className="block text-sm font-semibold text-[#000077]"
              >
                1. Semanas de gestación
              </label>
              <input
                id="semanas-gestacion"
                data-testid="input-semanas-gestacion-detecta"
                name="semanas_gestacion"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={semanasGestacion}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  if (nextValue === '' || /^\d+$/.test(nextValue)) {
                    setSemanasGestacion(nextValue);
                    setErrorGuardarSemanas('');
                  }
                }}
                onBlur={guardarSemanasGestacion}
                className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
              />
              {updateCasoMutation.isPending && (
                <p
                  data-testid="status-semanas-gestacion-saving"
                  role="status"
                  className="text-xs text-[#4D4D51]"
                >
                  Guardando las semanas de gestación…
                </p>
              )}
              {errorGuardarSemanas && (
                <p
                  data-testid="error-semanas-gestacion-save"
                  role="alert"
                  className="text-xs font-medium text-[#FC7000]"
                >
                  {errorGuardarSemanas}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <label
                htmlFor="trimestre-gestacion"
                className="block text-sm font-semibold text-[#000077]"
              >
                Trimestre
              </label>
              <input
                id="trimestre-gestacion"
                name="trimestre_gestacion"
                type="text"
                readOnly
                value={trimestre}
                placeholder="Se calcula automáticamente"
                className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
              />
            </div>
          </div>

          <PreguntaSiNo
            numero={2}
            pregunta="¿Tiene control prenatal en un establecimiento de salud?"
            valor={controlPrenatal}
            onChange={setControlPrenatal}
          />
          <PreguntaSiNo
            numero={3}
            pregunta="¿Toma sulfato ferroso con ácido fólico?"
            valor={tomaSulfatoHierro}
            onChange={setTomaSulfatoHierro}
          />
          <PreguntaSiNo
            numero={4}
            pregunta="¿Le han dicho antes que tiene anemia en este embarazo?"
            valor={anemiaEnEmbarazo}
            onChange={setAnemiaEnEmbarazo}
            incluyeNoSabe
          />

          <section aria-labelledby="triaje-gestantes-heading" className="space-y-5 pt-2">
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
              <span className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0" aria-hidden="true" />
              <h3
                id="triaje-gestantes-heading"
                className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]"
              >
                TRIAJE
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <CampoDecimal
                id="peso-gestantes"
                label="5. Peso (kg)"
                value={peso}
                onChange={setPeso}
                placeholder="Ej. 62.5"
              />
              <CampoDecimal
                id="talla-gestantes"
                label="6. Talla (cm)"
                value={talla}
                onChange={setTalla}
                placeholder="Ej. 158.5"
              />
              <CampoDecimal
                id="temperatura-gestantes"
                label="7. Temperatura (°C)"
                value={temperatura}
                onChange={setTemperatura}
                placeholder="Ej. 36.5"
              />
            </div>
          </section>

          <section aria-labelledby="hemoglobina-gestantes-heading" className="space-y-5 pt-2">
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
              <span className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0" aria-hidden="true" />
              <h3
                id="hemoglobina-gestantes-heading"
                className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]"
              >
                HEMOGLOBINA
              </h3>
            </div>

            <PreguntaSiNo
              numero={8}
              pregunta="¿Se tomó la muestra de hemoglobina?"
              valor={seTomoHemoglobina}
              onChange={(value) => {
                setSeTomoHemoglobina(value);
                setMotivoNoTomaHemoglobina('');
                setHemoglobinaObservada('');
              }}
            />

            {seTomoHemoglobina === 'no' && (
              <>
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    9. Motivo por el que no se tomó
                  </legend>
                  <div className="flex flex-col gap-3">
                    {[
                      'La gestante no aceptó',
                      'No fue posible tomarla',
                      'Otro',
                    ].map((motivo) => (
                      <label key={motivo} className="inline-flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="radio"
                          name="motivo_no_toma_hemoglobina_gestantes"
                          value={motivo}
                          checked={motivoNoTomaHemoglobina === motivo}
                          onChange={() => setMotivoNoTomaHemoglobina(motivo)}
                          className="w-5 h-5 accent-[#FC7000]"
                        />
                        <span className="text-sm sm:text-base text-[#4D4D51]">{motivo}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <p
                  data-testid="warning-hemoglobina-pendiente-gestantes"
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
                  <CampoDecimal
                    id="hemoglobina-observada-gestantes"
                    label="10. Hemoglobina observada (g/dL), valor del equipo sin ajuste"
                    value={hemoglobinaObservada}
                    onChange={setHemoglobinaObservada}
                    placeholder="Ej. 12.5"
                  />
                  <div className="space-y-2">
                    <label
                      htmlFor="hemoglobina-ajustada-gestantes"
                      className="block text-sm font-semibold text-[#000077]"
                    >
                      11. Hemoglobina ajustada por altitud (g/dL)
                    </label>
                    <input
                      id="hemoglobina-ajustada-gestantes"
                      name="hemoglobina_ajustada_gestantes"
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
                <div className="space-y-2">
                  <label
                    htmlFor="clasificacion-anemia-gestantes"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    12. Clasificación de la anemia según la hemoglobina ajustada y el trimestre de gestación
                  </label>
                  <input
                    id="clasificacion-anemia-gestantes"
                    name="clasificacion_anemia_gestantes"
                    type="text"
                    readOnly
                    value={clasificacionAnemia}
                    placeholder="Se calcula automáticamente según el trimestre y la hemoglobina"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                  />
                </div>
                {requierePcrFerritina && (
                    <FerritinaPcrGestantes
                      trimestre={trimestre}
                      tomaMuestra={seTomaronPcrFerritina}
                      onTomaMuestraChange={(value) => {
                        setSeTomaronPcrFerritina(value);
                        if (value === 'si') {
                          setMotivoNoTomaPcrFerritina(null);
                        } else {
                          setResultadoFerritina('');
                          setResultadoPcr('');
                        }
                      }}
                      motivoNoToma={motivoNoTomaPcrFerritina}
                      onMotivoNoTomaChange={setMotivoNoTomaPcrFerritina}
                      resultadoFerritina={resultadoFerritina}
                      onChangeFerritina={setResultadoFerritina}
                      clasificacionFerritina={clasificacionFerritina}
                      resultadoPcr={resultadoPcr}
                      onChangePcr={setResultadoPcr}
                    />
                  )}
                {clasificacionAnemia === 'Sin anemia' && (
                  <AccionGestantes clasificacion={clasificacionAnemia} />
                )}
                {laboratoriosCompletos &&
                  (clasificacionAnemia === 'Anemia leve' ||
                    clasificacionAnemia === 'Anemia moderada' ||
                    clasificacionAnemia === 'Anemia severa') && (
                    <AccionGestantes clasificacion={clasificacionAnemia} />
                  )}
              </>
            )}
          </section>
          {seTomoHemoglobina !== 'no' &&
            (!requierePcrFerritina || seTomaronPcrFerritina === 'si') && (
            <CierreDerivacionGestantes
              onContinueAcompanaAnemia={onContinueAcompanaAnemia}
              onGoToGestionaAnemia={onGoToGestionaAnemia}
            />
          )}
        </div>
      </section>
    </div>
  );
}

function FerritinaPcrGestantes({
  trimestre,
  tomaMuestra,
  onTomaMuestraChange,
  motivoNoToma,
  onMotivoNoTomaChange,
  resultadoFerritina,
  onChangeFerritina,
  clasificacionFerritina,
  resultadoPcr,
  onChangePcr,
}: {
  trimestre: string;
  tomaMuestra: PcrFerritinaCollectionAnswer;
  onTomaMuestraChange: (value: 'si' | 'no') => void;
  motivoNoToma: PcrFerritinaCollectionReason;
  onMotivoNoTomaChange: (
    value: Exclude<PcrFerritinaCollectionReason, null>,
  ) => void;
  resultadoFerritina: string;
  onChangeFerritina: (value: string) => void;
  clasificacionFerritina: string;
  resultadoPcr: string;
  onChangePcr: (value: string) => void;
}) {
  return (
    <section aria-labelledby="ferritina-pcr-gestantes-heading" className="space-y-5 pt-2">
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
        <span className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0" aria-hidden="true" />
        <h3
          id="ferritina-pcr-gestantes-heading"
          className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]"
        >
          FERRITINA Y PROTEÍNA C REACTIVA (PCR)
        </h3>
      </div>

      <PcrFerritinaCollectionGate
        id="gestantes"
        questionNumber={13}
        reasonNumber={14}
        answer={tomaMuestra}
        onAnswerChange={onTomaMuestraChange}
        reason={motivoNoToma}
        onReasonChange={onMotivoNoTomaChange}
      />

      {tomaMuestra === 'si' && (
      <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <CampoDecimal
          id="resultado-ferritina-gestantes"
          label="15. Resultado de ferritina (µg/L)"
          value={resultadoFerritina}
          onChange={onChangeFerritina}
          placeholder="Ej. 24.5"
        />
        <div className="space-y-2">
          <label
            htmlFor="clasificacion-ferritina-gestantes"
            className="block text-sm font-semibold text-[#000077]"
          >
            16. Clasificación de la ferritina
          </label>
          <input
            id="clasificacion-ferritina-gestantes"
            name="clasificacion_ferritina_gestantes"
            type="text"
            readOnly
            value={clasificacionFerritina}
            placeholder="Se calcula automáticamente"
            className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
          />
        </div>
      </div>

      <CampoDecimal
        id="resultado-pcr-gestantes"
        label="17. Resultado de proteína C reactiva (mg/L)"
        value={resultadoPcr}
        onChange={onChangePcr}
        placeholder="Ej. 4.2"
      />

      <p className="rounded-lg border border-[#1367FF]/15 bg-[#1367FF]/[0.04] px-4 py-3 text-sm leading-6 text-[#4D4D51]">
        Nota: La norma técnica no da un valor de PCR para gestantes ni ajusta la ferritina por inflamación en el embarazo. El resultado se registra como un referencia para el médico del establecimiento de salud.
      </p>
      </>
      )}
    </section>
  );
}

function AccionGestantes({
  clasificacion,
}: {
  clasificacion: 'Sin anemia' | 'Anemia leve' | 'Anemia moderada' | 'Anemia severa';
}) {
  const question =
    clasificacion === 'Sin anemia'
      ? 18
      : clasificacion === 'Anemia leve'
        ? 19
        : 20;
  const title =
    question === 18
      ? 'Sin anemia: acción realizada'
      : question === 19
        ? 'Anemia leve: acción realizada'
        : 'Anemia moderada o severa: acción realizada';
  const options =
    question === 18
      ? [
          'Se orientó iniciar o continuar la suplementación preventiva en el establecimiento, según la edad',
          'Se orientó a la gestante para que repita la prueba de hemoglobina en los próximos 3 meses',
        ]
      : question === 19
        ? [
            'Derivación a obstetricia del establecimiento, con seguimiento hasta confirmar su asistencia',
            'La gestante rechazó la derivación',
          ]
        : [
            'Derivación o referencia inmediata a obstetricia o atención especializada',
            'La gestante rechazó la referencia',
          ];

  return (
    <section aria-labelledby="accion-gestantes-heading" className="space-y-5 pt-2">
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
        <span className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0" aria-hidden="true" />
        <h3
          id="accion-gestantes-heading"
          className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]"
        >
          ACCIÓN SEGÚN EL RESULTADO
        </h3>
      </div>
      <fieldset className="space-y-3">
        <legend className="text-sm sm:text-base font-semibold text-[#000077]">
          {question}. {title}
        </legend>
        <div className="flex flex-col gap-3">
          {options.map((option) => (
            <label key={option} className="flex items-start gap-3 cursor-pointer">
              <input
                type={question === 18 ? 'checkbox' : 'radio'}
                name={`accion_gestantes_${question}`}
                value={option}
                className="mt-0.5 w-5 h-5 shrink-0 accent-[#FC7000]"
              />
              <span className="text-sm sm:text-base leading-6 text-[#4D4D51]">
                {option}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}

function PreguntaSiNo({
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
          <label key={opcion.value} className="inline-flex items-center gap-2.5 cursor-pointer">
            <input
              type="radio"
              name={`pregunta_${numero}_gestantes`}
              value={opcion.value}
              checked={valor === opcion.value}
              onChange={() => onChange(opcion.value)}
              className="w-5 h-5 accent-[#FC7000]"
            />
            <span className="text-sm sm:text-base text-[#4D4D51]">{opcion.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function CampoDecimal({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-[#000077]">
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
