import { useState } from 'react';
import { Save } from 'lucide-react';
import {
  calcularHemoglobinaAjustada,
  mensajeAjusteAltitudNoDisponible,
} from '@/components/sections/hemoglobinaAltitud';

interface AcompanaCierrePlanProps {
  visita: number;
  esUltimaVisita: boolean;
  mostrarDetallesCierre: boolean;
  esMenor?: boolean;
  esGestante: boolean;
  numeroAdicional?: number;
  altitudResidenciaMsnm: number | null;
  faseCerrada: boolean;
  onCerrarFase: () => void;
}

const MOTIVOS_NO_TOMA_CIERRE = [
  { value: 'no_acepto', label: 'La gestante no aceptó' },
  { value: 'no_fue_posible', label: 'No fue posible tomarla' },
  { value: 'otro', label: 'Otro' },
] as const;

const CLASIFICACIONES_ANEMIA = [
  { value: 'sin_anemia', label: 'Sin anemia' },
  { value: 'anemia_leve', label: 'Anemia leve' },
  { value: 'anemia_moderada', label: 'Anemia moderada' },
  { value: 'anemia_severa', label: 'Anemia severa' },
] as const;

const MOTIVOS_CIERRE = [
  { value: 'sin_anemia', label: 'Sin anemia al cierre' },
  {
    value: 'persiste_anemia',
    label: 'Persiste la anemia: referido al establecimiento',
  },
  { value: 'fallecido', label: 'Fallecido' },
  { value: 'se_mudo', label: 'Se mudó de localidad' },
  { value: 'no_se_ubico', label: 'No se ubicó en la visita' },
  { value: 'rechazo_seguimiento', label: 'Rechazó el seguimiento' },
  { value: 'termino_embarazo', label: 'Terminó el embarazo (parto)' },
] as const;
const MOTIVOS_CIERRE_NO_GESTANTE = MOTIVOS_CIERRE.filter(
  (motivo) => motivo.value !== 'termino_embarazo',
);

const YES_NO_OPTIONS = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
] as const;

function isValidDecimal(value: string) {
  return /^\d*([.,]\d*)?$/.test(value);
}

function RadioOptions({
  name,
  value,
  options,
  testIdPrefix,
  onChange,
}: {
  name: string;
  value: string | null;
  options: readonly { value: string; label: string }[];
  testIdPrefix: string;
  onChange: (nextValue: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((option) => (
        <label
          key={option.value}
          className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
            value === option.value
              ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
              : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
          }`}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            data-testid={`${testIdPrefix}-${option.value}`}
            onChange={() => onChange(option.value)}
            className="accent-[#000077]"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}

export default function AcompanaCierrePlan({
  visita,
  esUltimaVisita,
  mostrarDetallesCierre,
  esMenor = false,
  esGestante,
  numeroAdicional: numeroAdicionalProp,
  altitudResidenciaMsnm,
  faseCerrada,
  onCerrarFase,
}: AcompanaCierrePlanProps) {
  const [muestraCierre, setMuestraCierre] = useState<string | null>(null);
  const [motivoNoToma, setMotivoNoToma] = useState<string | null>(null);
  const [hemoglobinaObservada, setHemoglobinaObservada] = useState('');
  const [clasificacion, setClasificacion] = useState<string | null>(null);
  const [capacitacion, setCapacitacion] = useState<string | null>(null);
  const [materialInformativo, setMaterialInformativo] = useState<string | null>(
    null,
  );
  const [motivoCierre, setMotivoCierre] = useState<string | null>(null);
  const [observaciones, setObservaciones] = useState('');
  const numeroAdicional = numeroAdicionalProp ?? (esMenor ? 1 : 0);
  const motivosNoTomaCierre = esMenor
    ? MOTIVOS_NO_TOMA_CIERRE.map((motivo) =>
        motivo.value === 'no_acepto'
          ? { ...motivo, label: 'El menor o su apoderado no aceptó' }
          : motivo,
      )
    : MOTIVOS_NO_TOMA_CIERRE;

  const observedValue =
    hemoglobinaObservada.trim() === ''
      ? null
      : Number(hemoglobinaObservada.replace(',', '.'));
  const adjustedValue =
    observedValue !== null
      ? calcularHemoglobinaAjustada(
          observedValue,
          altitudResidenciaMsnm,
        )
      : null;
  const adjustedHemoglobin =
    adjustedValue !== null ? adjustedValue.toFixed(1) : '';
  const showNoSampleReason = !esUltimaVisita || muestraCierre === 'no';
  const showClosingResults = !esUltimaVisita || muestraCierre === 'si';

  return (
    <section
      aria-labelledby={`acompana-cierre-plan-${visita}`}
      className="mt-8 space-y-6"
    >
      <div className="flex items-center gap-2.5 border-b border-[#000077]/12 pb-2.5">
        <span
          className="h-5 w-1 shrink-0 rounded-full bg-[#FC7000]"
          aria-hidden="true"
        />
        <h2
          id={`acompana-cierre-plan-${visita}`}
          className="font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base"
        >
          CIERRE DEL PLAN
        </h2>
      </div>

      <fieldset
        disabled={!esUltimaVisita}
        aria-disabled={!esUltimaVisita}
        className={`space-y-6 rounded-2xl border p-5 sm:p-6 ${
          esUltimaVisita
            ? 'border-[#000077]/15 bg-white'
            : 'border-gray-200 bg-gray-100 opacity-70'
        }`}
      >
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            {37 + numeroAdicional}. ¿Se realizó la prueba de hemoglobina de cierre?
          </legend>
          <RadioOptions
            name={`prueba-hemoglobina-cierre-${visita}`}
            value={muestraCierre}
            options={YES_NO_OPTIONS}
            testIdPrefix={`radio-prueba-hemoglobina-cierre-${visita}`}
            onChange={(value) => {
              setMuestraCierre(value);
              setMotivoNoToma(null);
              setHemoglobinaObservada('');
              setClasificacion(null);
            }}
          />
        </fieldset>

        {showNoSampleReason && (
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[#000077] sm:text-base">
              {38 + numeroAdicional}. Motivo por el que no se realizó la prueba de cierre
            </legend>
            <RadioOptions
              name={`motivo-no-prueba-cierre-${visita}`}
              value={motivoNoToma}
              options={motivosNoTomaCierre}
              testIdPrefix={`radio-motivo-no-prueba-cierre-${visita}`}
              onChange={setMotivoNoToma}
            />
          </fieldset>
        )}

        {showClosingResults && (
          <>
            <div className="space-y-3">
              <label
                htmlFor={`hemoglobina-observada-cierre-${visita}`}
                className="block text-sm font-semibold text-[#000077] sm:text-base"
              >
                {39 + numeroAdicional}. Resultado de la hemoglobina de cierre: hemoglobina observada (g/dL)
              </label>
              <input
                id={`hemoglobina-observada-cierre-${visita}`}
                data-testid={`input-hemoglobina-observada-cierre-${visita}`}
                type="text"
                inputMode="decimal"
                pattern="[0-9]*[.,]?[0-9]*"
                value={hemoglobinaObservada}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  if (isValidDecimal(nextValue)) {
                    setHemoglobinaObservada(nextValue);
                  }
                }}
                className="h-11 w-full max-w-md rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor={`hemoglobina-ajustada-cierre-${visita}`}
                className="block text-sm font-semibold text-[#000077] sm:text-base"
              >
                {40 + numeroAdicional}. Hemoglobina de cierre ajustada por altitud (g/dL)
              </label>
              <input
                id={`hemoglobina-ajustada-cierre-${visita}`}
                data-testid={`input-hemoglobina-ajustada-cierre-${visita}`}
                type="text"
                readOnly
                value={adjustedHemoglobin}
                placeholder="Se calcula automáticamente con la altitud de Detecta"
                className="h-11 w-full max-w-md cursor-default rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] px-3.5 text-sm text-[#000077] placeholder:text-[#4D4D51]/50 focus:outline-none"
              />
              {observedValue !== null && adjustedValue === null && (
                <p
                  data-testid={`warning-ajuste-altitud-cierre-${visita}`}
                  role="status"
                  className="text-sm text-[#FC7000]"
                >
                  {altitudResidenciaMsnm === null
                    ? 'No hay altitud de residencia registrada en Detecta para este caso; no se puede calcular el ajuste.'
                    : mensajeAjusteAltitudNoDisponible(
                        altitudResidenciaMsnm,
                      )}
                </p>
              )}
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                {41 + numeroAdicional}. Tipo de resultado: clasificación de la anemia al cierre
              </legend>
              <RadioOptions
                name={`clasificacion-anemia-cierre-${visita}`}
                value={clasificacion}
                options={CLASIFICACIONES_ANEMIA}
                testIdPrefix={`radio-clasificacion-anemia-cierre-${visita}`}
                onChange={setClasificacion}
              />
            </fieldset>
          </>
        )}

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            {42 + numeroAdicional}. ¿Se realizó una capacitación sobre la prevención de la anemia y las acciones que deben adoptarse ante posibles casos?
          </legend>
          <RadioOptions
            name={`capacitacion-prevencion-anemia-${visita}`}
            value={capacitacion}
            options={YES_NO_OPTIONS}
            testIdPrefix={`radio-capacitacion-prevencion-anemia-${visita}`}
            onChange={setCapacitacion}
          />
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            {43 + numeroAdicional}. ¿Se entregó material informativo y educativo sobre la prevención de la anemia y los cuidados necesarios?
          </legend>
          <RadioOptions
            name={`material-prevencion-anemia-${visita}`}
            value={materialInformativo}
            options={YES_NO_OPTIONS}
            testIdPrefix={`radio-material-prevencion-anemia-${visita}`}
            onChange={setMaterialInformativo}
          />
        </fieldset>
      </fieldset>

      {mostrarDetallesCierre && (
        <>
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[#000077] sm:text-base">
              {44 + numeroAdicional}. Motivo de cierre del seguimiento
            </legend>
            <RadioOptions
              name={`motivo-cierre-seguimiento-${visita}`}
              value={motivoCierre}
              options={
                esGestante ? MOTIVOS_CIERRE : MOTIVOS_CIERRE_NO_GESTANTE
              }
              testIdPrefix={`radio-motivo-cierre-seguimiento-${visita}`}
              onChange={(value) => {
                setMotivoCierre(value);
                setObservaciones('');
              }}
            />
          </fieldset>

          <section
            aria-labelledby={`observaciones-cierre-acompana-heading-${visita}`}
            className="space-y-4"
          >
            <div className="flex items-center gap-2.5 border-b border-[#000077]/12 pb-2.5">
              <span
                className="h-5 w-1 shrink-0 rounded-full bg-[#FC7000]"
                aria-hidden="true"
              />
              <h3
                id={`observaciones-cierre-acompana-heading-${visita}`}
                className="font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base"
              >
                OBSERVACIONES
              </h3>
            </div>
            <div className="space-y-2">
              <label
                htmlFor={`observaciones-cierre-acompana-${visita}`}
                className="block text-sm font-semibold text-[#000077] sm:text-base"
              >
                {45 + numeroAdicional}. Observaciones
              </label>
              <textarea
                id={`observaciones-cierre-acompana-${visita}`}
                data-testid={`textarea-observaciones-cierre-acompana-${visita}`}
                rows={4}
                value={observaciones}
                onChange={(event) => setObservaciones(event.target.value)}
                className="w-full resize-y rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 py-3 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
              />
            </div>
          </section>
        </>
      )}

      <div className="pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            data-testid={`button-close-acompana-final-${visita}`}
            disabled={faseCerrada}
            onClick={onCerrarFase}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#000077] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-default disabled:opacity-60"
          >
            Cierre Acompaña
          </button>
          <button
            type="button"
            data-testid={`button-save-acompana-final-${visita}`}
            aria-label="Guardar"
            title="Guardar"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#000077]/20 px-5 py-2.5 text-sm font-semibold text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF]/[0.05]"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Guardar
          </button>
        </div>
        {faseCerrada && (
          <p
            data-testid={`status-acompana-final-closed-${visita}`}
            role="status"
            className="mt-3 rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
          >
            Fase Acompaña cerrada
          </p>
        )}
      </div>
    </section>
  );
}
