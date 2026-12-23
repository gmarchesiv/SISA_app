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

export function calculateCompletedMonths(
  isoDate: string,
  today = new Date(),
): number | null {
  if (!isoDate) return null;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part))) {
    return null;
  }
  const [year, month, day] = parts;
  const birthDate = new Date(year, month - 1, day);
  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day
  ) {
    return null;
  }

  let months =
    (today.getFullYear() - year) * 12 + (today.getMonth() + 1 - month);
  if (months < 0) return null;

  const anniversaryYear = year + Math.floor((month - 1 + months) / 12);
  const anniversaryMonthIndex = (month - 1 + months) % 12;
  const anniversaryMonth = anniversaryMonthIndex + 1;
  const lastDayOfAnniversaryMonth = new Date(
    anniversaryYear,
    anniversaryMonth,
    0,
  ).getDate();
  const anniversaryDay = Math.min(day, lastDayOfAnniversaryMonth);
  const isBeforeMonthlyAnniversary =
    today.getFullYear() < anniversaryYear ||
    (today.getFullYear() === anniversaryYear &&
      today.getMonth() + 1 < anniversaryMonth) ||
    (today.getFullYear() === anniversaryYear &&
      today.getMonth() + 1 === anniversaryMonth &&
      today.getDate() < anniversaryDay);
  if (isBeforeMonthlyAnniversary) months -= 1;
  return months >= 0 ? months : null;
}

export function calculateAgeInDays(
  isoDate: string,
  today = new Date(),
): number | null {
  if (!isoDate) return null;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part))) {
    return null;
  }
  const [year, month, day] = parts;
  const birthDate = new Date(year, month - 1, day);
  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day
  ) {
    return null;
  }
  const birthUtc = Date.UTC(year, month - 1, day);
  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const ageDays = Math.floor((todayUtc - birthUtc) / 86_400_000);
  return ageDays >= 0 ? ageDays : null;
}

export function clasificarAnemiaMenorDeUnAno(
  hemoglobinaAjustada: number | null,
  edadDias: number | null,
  edadMeses: number | null,
  respuestaNacimiento: string,
): { valor: string; nota: string } {
  const resultadoVacio = { valor: '', nota: '' };
  if (
    hemoglobinaAjustada === null ||
    !Number.isFinite(hemoglobinaAjustada)
  ) {
    return resultadoVacio;
  }
  if (edadMeses === null || edadMeses < 0) {
    return {
      valor: '',
      nota: 'No se pudo calcular la edad desde la fecha de nacimiento.',
    };
  }

  if (edadMeses >= 6) {
    if (hemoglobinaAjustada < 7) {
      return { valor: 'Anemia severa', nota: '' };
    }
    if (hemoglobinaAjustada < 9.5) {
      return { valor: 'Anemia moderada', nota: '' };
    }
    if (hemoglobinaAjustada < 10.5) {
      return { valor: 'Anemia leve', nota: '' };
    }
    return { valor: 'Sin anemia', nota: '' };
  }

  const esPrematuro = respuestaNacimiento === 'si';
  const esTermino =
    respuestaNacimiento === 'no' || respuestaNacimiento === 'no_sabe';
  if (!esPrematuro && !esTermino) {
    return {
      valor: '',
      nota: 'Responda la pregunta 1 para clasificar a menores de 6 meses.',
    };
  }

  if (esPrematuro) {
    if (edadDias === null) {
      return {
        valor: '',
        nota: 'No se pudo calcular la edad desde la fecha de nacimiento.',
      };
    }
    if (edadDias <= 6) {
      return {
        valor: hemoglobinaAjustada <= 13 ? 'Con anemia' : 'Sin anemia',
        nota: '',
      };
    }
    if (edadDias <= 27) {
      return {
        valor: hemoglobinaAjustada <= 10 ? 'Con anemia' : 'Sin anemia',
        nota: '',
      };
    }
    if (edadMeses < 2) {
      return {
        valor: hemoglobinaAjustada <= 8 ? 'Con anemia' : 'Sin anemia',
        nota: '',
      };
    }
    if (hemoglobinaAjustada < 13.5) {
      return { valor: 'Con anemia', nota: '' };
    }
    if (hemoglobinaAjustada <= 18.5) {
      return { valor: 'Sin anemia', nota: '' };
    }
    return {
      valor: '',
      nota: 'El resultado está fuera del rango indicado en la tabla para este grupo.',
    };
  }

  if (edadMeses < 2) {
    if (hemoglobinaAjustada < 13.5) {
      return {
        valor: 'Con anemia',
        nota:
          respuestaNacimiento === 'no_sabe'
            ? '“No sabe” se clasifica como nacido a término.'
            : '',
      };
    }
    if (hemoglobinaAjustada <= 18.5) {
      return {
        valor: 'Sin anemia',
        nota:
          respuestaNacimiento === 'no_sabe'
            ? '“No sabe” se clasifica como nacido a término.'
            : '',
      };
    }
    return {
      valor: '',
      nota: 'El resultado está fuera del rango indicado en la tabla para este grupo.',
    };
  }

  if (hemoglobinaAjustada < 9.5) {
    return {
      valor: 'Con anemia',
      nota:
        respuestaNacimiento === 'no_sabe'
          ? '“No sabe” se clasifica como nacido a término.'
          : '',
    };
  }
  if (hemoglobinaAjustada <= 13.5) {
    return {
      valor: 'Sin anemia',
      nota:
        respuestaNacimiento === 'no_sabe'
          ? '“No sabe” se clasifica como nacido a término.'
          : '',
    };
  }
  return {
    valor: '',
    nota: 'El resultado está fuera del rango indicado en la tabla para este grupo.',
  };
}

export function clasificarPcrMenor(resultadoPcr: number | null): string {
  if (
    resultadoPcr === null ||
    !Number.isFinite(resultadoPcr) ||
    resultadoPcr < 0
  ) {
    return '';
  }
  return resultadoPcr <= 5 ? 'Sin inflamación' : 'Con inflamación';
}

export function clasificarFerritinaMenor(
  clasificacionPcr: string,
  resultadoFerritina: number | null,
): string {
  if (
    resultadoFerritina === null ||
    !Number.isFinite(resultadoFerritina) ||
    resultadoFerritina < 0
  ) {
    return '';
  }
  if (clasificacionPcr === 'Sin inflamación') {
    return resultadoFerritina < 12
      ? 'Deficiencia de hierro'
      : 'Sin deficiencia de hierro';
  }
  if (clasificacionPcr === 'Con inflamación') {
    return resultadoFerritina < 30
      ? 'Deficiencia de hierro'
      : 'Sin deficiencia de hierro';
  }
  return '';
}

function parseDecimalInput(value: string): number | null {
  if (value.trim() === '') return null;
  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export default function FichaAnemiaMenoresUnAno({
  participantName,
  participantDateOfBirth,
  altitudeMsnm,
  onContinueAcompanaAnemia,
  onGoToGestionaAnemia,
  onBack,
  showSaveButton = false,
}: {
  participantName?: string;
  participantDateOfBirth: string;
  altitudeMsnm: number | null;
  onContinueAcompanaAnemia: () => void;
  onGoToGestionaAnemia: () => void;
  onBack: () => void;
  showSaveButton?: boolean;
}) {
  const { data: establecimientos = [] } = useListEstablecimientos();
  const [respuestas, setRespuestas] = useState<Record<number, string>>({});
  const [triaje, setTriaje] = useState<Record<string, string>>({});
  const [seTomoHemoglobina, setSeTomoHemoglobina] = useState('');
  const [motivoNoToma, setMotivoNoToma] = useState('');
  const [hemoglobinaObservada, setHemoglobinaObservada] = useState('');
  const [resultadoPcr, setResultadoPcr] = useState('');
  const [resultadoFerritina, setResultadoFerritina] = useState('');
  const [seTomaronPcrFerritina, setSeTomaronPcrFerritina] =
    useState<PcrFerritinaCollectionAnswer>(null);
  const [motivoNoTomaPcrFerritina, setMotivoNoTomaPcrFerritina] =
    useState<PcrFerritinaCollectionReason>(null);
  const [accionesSinAnemia, setAccionesSinAnemia] = useState<string[]>([]);
  const [accionConAnemia, setAccionConAnemia] = useState('');
  const [accionAnemiaSevera, setAccionAnemiaSevera] = useState('');
  const [derivacion, setDerivacion] = useState('');
  const [establecimientoDerivacion, setEstablecimientoDerivacion] =
    useState('');
  const [responsableDerivacion, setResponsableDerivacion] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const valorHbObservada =
    hemoglobinaObservada.trim() === ''
      ? Number.NaN
      : Number(hemoglobinaObservada.replace(',', '.'));
  const hemoglobinaAjustadaNumero =
    seTomoHemoglobina === 'si' && Number.isFinite(valorHbObservada)
      ? calcularHemoglobinaAjustada(valorHbObservada, altitudeMsnm)
      : null;
  const hemoglobinaAjustada =
    hemoglobinaAjustadaNumero !== null
      ? hemoglobinaAjustadaNumero.toFixed(1)
      : '';
  const mensajeAjusteAltitud =
    seTomoHemoglobina === 'si' &&
    hemoglobinaObservada.trim() !== '' &&
    hemoglobinaAjustada === ''
      ? mensajeAjusteAltitudNoDisponible(altitudeMsnm)
      : '';
  const edadMeses = calculateCompletedMonths(participantDateOfBirth);
  const edadDias = calculateAgeInDays(participantDateOfBirth);
  const resultadoClasificacion =
    hemoglobinaAjustada === ''
      ? { valor: '', nota: '' }
      : clasificarAnemiaMenorDeUnAno(
          Number(hemoglobinaAjustada),
          edadDias,
          edadMeses,
          respuestas[1] ?? '',
        );
  const valorPcr = parseDecimalInput(resultadoPcr);
  const clasificacionPcr = clasificarPcrMenor(valorPcr);
  const valorFerritina = parseDecimalInput(resultadoFerritina);
  const clasificacionFerritina = clasificarFerritinaMenor(
    clasificacionPcr,
    valorFerritina,
  );
  const mostrarPcrFerritina =
    resultadoClasificacion.valor !== '' &&
    resultadoClasificacion.valor !== 'Sin anemia';
  const puedeContinuarDespuesPcr =
    !mostrarPcrFerritina || seTomaronPcrFerritina === 'si';
  const mostrarAccionAnemia =
    resultadoClasificacion.valor === 'Anemia leve' ||
    resultadoClasificacion.valor === 'Anemia moderada' ||
    (resultadoClasificacion.valor === 'Con anemia' &&
      edadMeses !== null &&
      edadMeses < 6);
  useEffect(() => {
    if (!mostrarPcrFerritina) {
      setSeTomaronPcrFerritina(null);
      setMotivoNoTomaPcrFerritina(null);
      setResultadoPcr('');
      setResultadoFerritina('');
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
              Ficha de anemia · Menores de 1 año
            </h2>
          </div>
          {participantName && (
            <div className="text-sm text-[#000077] bg-[#000077]/[0.03] border border-[#000077]/10 rounded-lg px-3.5 py-2">
              <div className="font-semibold">{participantName}</div>
              {edadMeses !== null && (
                <div className="text-xs text-[#4D4D51]/80">
                  {edadMeses} {edadMeses === 1 ? 'mes' : 'meses'}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="p-6 sm:p-8 space-y-7">
          <section aria-labelledby="antecedentes-menores-heading" className="space-y-5">
            <SectionHeading id="antecedentes-menores-heading">
              ANTECEDENTES
            </SectionHeading>
            <PreguntaAntecedentes
              numero={1}
              pregunta="¿Nació antes de las 37 semanas o con peso menor de 2500 gramos?"
              valor={respuestas[1] ?? ''}
              onChange={(valor) =>
                setRespuestas((current) => ({ ...current, 1: valor }))
              }
              incluyeNoSabe
            />
            <PreguntaAntecedentes
              numero={2}
              pregunta="¿Recibe suplemento de hierro o micronutrientes?"
              valor={respuestas[2] ?? ''}
              onChange={(valor) =>
                setRespuestas((current) => ({ ...current, 2: valor }))
              }
            />
            <PreguntaAntecedentes
              numero={3}
              pregunta="¿Recibe lactancia materna?"
              valor={respuestas[3] ?? ''}
              onChange={(valor) =>
                setRespuestas((current) => ({ ...current, 3: valor }))
              }
            />
            <PreguntaAntecedentes
              numero={4}
              pregunta="¿Le han dicho antes que tiene anemia?"
              valor={respuestas[4] ?? ''}
              onChange={(valor) =>
                setRespuestas((current) => ({ ...current, 4: valor }))
              }
              incluyeNoSabe
            />
          </section>

          <section aria-labelledby="triaje-menores-heading" className="space-y-5 pt-2">
            <SectionHeading id="triaje-menores-heading">TRIAJE</SectionHeading>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                { name: 'peso', label: '5. Peso (kg)', placeholder: 'Ej. 8.5' },
                { name: 'talla', label: '6. Talla (cm)', placeholder: 'Ej. 72.5' },
                {
                  name: 'temperatura',
                  label: '7. Temperatura (°C)',
                  placeholder: 'Ej. 36.5',
                },
                {
                  name: 'perimetro_abdominal',
                  label: '8. Perímetro abdominal (cm)',
                  placeholder: 'Ej. 45.5',
                },
              ].map((field) => (
                <CampoDecimalMenor
                  key={field.name}
                  id={`triaje-menores-${field.name}`}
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

          <section aria-labelledby="hemoglobina-menores-heading" className="space-y-5 pt-2">
            <SectionHeading id="hemoglobina-menores-heading">
              HEMOGLOBINA
            </SectionHeading>
            <PreguntaAntecedentes
              numero={9}
              grupo="muestra_hemoglobina_menores"
              pregunta="¿Se tomó la muestra de hemoglobina?"
              valor={seTomoHemoglobina}
              onChange={(valor) => {
                setSeTomoHemoglobina(valor);
                setMotivoNoToma('');
                setHemoglobinaObservada('');
              }}
            />

            {seTomoHemoglobina === 'no' && (
              <>
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    10. Motivo por el que no se tomó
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
                          name="motivo_no_toma_hemoglobina_menores"
                          value={motivo}
                          checked={motivoNoToma === motivo}
                          onChange={() => setMotivoNoToma(motivo)}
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
                  data-testid="warning-hemoglobina-pendiente-menores"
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
                  <CampoDecimalMenor
                    id="hemoglobina-observada-menores"
                    label="11. Hemoglobina observada (g/dL), valor del equipo sin ajuste"
                    value={hemoglobinaObservada}
                    placeholder="Ej. 12.5"
                    onChange={setHemoglobinaObservada}
                  />
                  <div className="space-y-2">
                    <label
                      htmlFor="hemoglobina-ajustada-menores"
                      className="block text-sm font-semibold text-[#000077]"
                    >
                      12. Hemoglobina ajustada por altitud (g/dL)
                    </label>
                    <input
                      id="hemoglobina-ajustada-menores"
                      name="hemoglobina_ajustada_menores"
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
                    htmlFor="clasificacion-anemia-menores"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    13. Clasificación de la anemia según la hemoglobina ajustada y la edad
                  </label>
                  <input
                    id="clasificacion-anemia-menores"
                    name="clasificacion_anemia_menores"
                    type="text"
                    readOnly
                    value={resultadoClasificacion.valor}
                    placeholder="Se calcula automáticamente"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                  />
                  {resultadoClasificacion.nota && (
                    <p className="text-xs text-[#4D4D51]" role="status">
                      {resultadoClasificacion.nota}
                    </p>
                  )}
                </div>
              </>
            )}
          </section>

          {mostrarPcrFerritina && (
            <section
              aria-labelledby="pcr-ferritina-menores-heading"
              className="space-y-5 pt-2"
            >
              <SectionHeading id="pcr-ferritina-menores-heading">
                PROTEÍNA C REACTIVA (PCR) Y FERRITINA
              </SectionHeading>
              <PcrFerritinaCollectionGate
                id="menores-un-ano"
                questionNumber={14}
                reasonNumber={15}
                answer={seTomaronPcrFerritina}
                onAnswerChange={(value) => {
                  setSeTomaronPcrFerritina(value);
                  setMotivoNoTomaPcrFerritina(null);
                  if (value === 'no') {
                    setResultadoPcr('');
                    setResultadoFerritina('');
                  }
                }}
                reason={motivoNoTomaPcrFerritina}
                onReasonChange={setMotivoNoTomaPcrFerritina}
              />
              {seTomaronPcrFerritina === 'si' && (
              <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <CampoDecimalMenor
                  id="resultado-pcr-menores"
                  label="16. Resultado de proteína C reactiva (mg/L)"
                  value={resultadoPcr}
                  placeholder="Ej. 5.2"
                  onChange={setResultadoPcr}
                />
                <div className="space-y-2">
                  <label
                    htmlFor="clasificacion-pcr-menores"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    17. Clasificación de la PCR
                  </label>
                  <input
                    id="clasificacion-pcr-menores"
                    name="clasificacion_pcr_menores"
                    type="text"
                    readOnly
                    value={clasificacionPcr}
                    placeholder="Se calcula automáticamente"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-semibold text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                  />
                </div>
                <CampoDecimalMenor
                  id="resultado-ferritina-menores"
                  label="18. Resultado de ferritina (µg/L)"
                  value={resultadoFerritina}
                  placeholder="Ej. 12.5"
                  onChange={setResultadoFerritina}
                />
                <div className="space-y-2">
                  <label
                    htmlFor="clasificacion-ferritina-menores"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    19. Clasificación de la ferritina
                  </label>
                  <input
                    id="clasificacion-ferritina-menores"
                    name="clasificacion_ferritina_menores"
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

          {puedeContinuarDespuesPcr &&
            (resultadoClasificacion.valor === 'Sin anemia' ||
              mostrarAccionAnemia ||
              resultadoClasificacion.valor === 'Anemia severa') && (
            <section
              aria-labelledby="accion-anemia-menores-heading"
              className="space-y-5 pt-2"
            >
              <SectionHeading id="accion-anemia-menores-heading">
                ACCIÓN SEGÚN EL RESULTADO
              </SectionHeading>
              {resultadoClasificacion.valor === 'Sin anemia' && (
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    20. Sin anemia: acción realizada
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
                          name="accion_menores_18"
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
                    21. Anemia leve, moderada o con anemia en menor de 6 meses: acción realizada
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
                          name="accion_menores_19"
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
              {resultadoClasificacion.valor === 'Anemia severa' && (
                <fieldset className="space-y-3">
                  <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                    22. Anemia severa: acción realizada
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
                          name="accion_menores_20"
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
            aria-labelledby="cierre-menores-heading"
            className="space-y-5 pt-2"
          >
            <SectionHeading id="cierre-menores-heading">CIERRE</SectionHeading>
            <PreguntaAntecedentes
              numero={23}
              grupo="cierre_menores"
              pregunta="¿Se brindó consejería sobre alimentación, suplementación e higiene?"
              valor={respuestas[23] ?? ''}
              onChange={(valor) =>
                setRespuestas((current) => ({ ...current, 23: valor }))
              }
            />
            <PreguntaAntecedentes
              numero={24}
              grupo="cierre_menores"
              pregunta="¿Se entregó la constancia con el resultado?"
              valor={respuestas[24] ?? ''}
              onChange={(valor) =>
                setRespuestas((current) => ({ ...current, 24: valor }))
              }
            />
          </section>

          <section
            aria-labelledby="derivacion-menores-heading"
            className="space-y-5 pt-2"
          >
            <SectionHeading id="derivacion-menores-heading">
              DERIVACIÓN
            </SectionHeading>
            <fieldset className="space-y-3">
              <legend className="text-sm sm:text-base font-semibold text-[#000077]">
                25. ¿Se derivó al menor a un establecimiento de salud?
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
                      name="derivacion_menores"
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
                    htmlFor="establecimiento-derivacion-menores"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    26. Nombre del establecimiento de salud al que se derivó
                  </label>
                  <select
                    id="establecimiento-derivacion-menores"
                    name="establecimiento_derivacion_menores"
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
                    htmlFor="responsable-establecimiento-menores"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    27. Responsable del establecimiento de salud al que se derivó: apellidos, nombres y cargo
                  </label>
                  <input
                    id="responsable-establecimiento-menores"
                    name="responsable_establecimiento_menores"
                    type="text"
                    value={responsableDerivacion}
                    onChange={(event) =>
                      setResponsableDerivacion(event.target.value)
                    }
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                  />
                </div>
                <p
                  data-testid="status-menor-derivado-eess"
                  role="status"
                  className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
                >
                  Paciente derivado a EESS
                </p>
              </div>
            )}
          </section>

          <section
            aria-labelledby="observaciones-menores-heading"
            className="space-y-5 pt-2"
          >
            <SectionHeading id="observaciones-menores-heading">
              OBSERVACIONES
            </SectionHeading>
            <div className="space-y-2">
              <label
                htmlFor="observaciones-menores"
                className="block text-sm font-semibold text-[#000077]"
              >
                28. Observaciones
              </label>
              <textarea
                id="observaciones-menores"
                name="observaciones_menores"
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
            label="Continua a Fase Gestiona"
            onClose={onGoToGestionaAnemia}
          />
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function SectionHeading({
  id,
  children,
}: {
  id: string;
  children: string;
}) {
  return (
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
      <span className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0" aria-hidden="true" />
      <h3
        id={id}
        className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077]"
      >
        {children}
      </h3>
    </div>
  );
}

function PreguntaAntecedentes({
  numero,
  grupo,
  pregunta,
  valor,
  onChange,
  incluyeNoSabe = false,
}: {
  numero: number;
  grupo?: string;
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
              name={`${grupo ?? 'antecedente_menores'}_${numero}`}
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

function CampoDecimalMenor({
  id,
  label,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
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
