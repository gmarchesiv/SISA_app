import { useState } from 'react';
import AcompanaMultiSelectDropdown from '@/components/sections/AcompanaMultiSelectDropdown';

interface AcompanaAccionesSeguimientoProps {
  visita: number;
  esUltimaVisita: boolean;
  esMenor?: boolean;
  esMenorUnAno?: boolean;
  esNinoUnoDos?: boolean;
  esNinoTresCuatro?: boolean;
  esNinoCincoAOnce?: boolean;
  esAdolescente?: boolean;
  esGestante?: boolean;
  numeroAdicional?: number;
}

const ACCIONES_SISA = [
  {
    value: 'verifico_suplemento',
    label: 'Se verificó cómo toma el suplemento (cantidad, frecuencia y molestias)',
  },
  {
    value: 'informacion_alimentacion',
    label:
      'Se brindó información sobre alimentación saludable y alimentos ricos en hierro',
  },
  {
    value: 'informacion_higiene',
    label:
      'Se brindó información sobre higiene (lavado de manos, agua segura y limpieza del espacio)',
  },
  {
    value: 'coordino_reposicion',
    label: 'Se coordinó con el establecimiento la reposición del suplemento',
  },
  {
    value: 'coordino_control',
    label: 'Se coordinó el control prenatal o una consulta médica',
  },
  {
    value: 'refirio_signos_alarma',
    label: 'Se refirió al establecimiento de salud por signos de alarma',
  },
  { value: 'ninguna', label: 'Ninguna' },
] as const;

const SEGUIMIENTO_FAMILIA = [
  {
    value: 'siguiente_visita',
    label: 'Continúa con la siguiente visita del plan',
  },
  {
    value: 'adelantar_visita',
    label:
      'Se adelanta la siguiente visita (por signos de alarma o suplemento sin tomar)',
  },
  {
    value: 'acudir_establecimiento',
    label: 'Debe acudir al establecimiento de salud antes de la siguiente visita',
  },
  {
    value: 'coordinacion_establecimiento',
    label:
      'Se coordinó con el establecimiento (reposición de suplemento o citas)',
  },
  {
    value: 'compromisos_familia',
    label:
      'Se acordaron compromisos con la familia (suplemento, alimentación e higiene)',
  },
  {
    value: 'cierre_plan',
    label: 'Cierre del plan (solo en la visita de cierre)',
  },
] as const;

function toggleSelection(
  selected: string[],
  setSelected: (next: string[]) => void,
  value: string,
) {
  setSelected(
    selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value],
  );
}

export default function AcompanaAccionesSeguimiento({
  visita,
  esUltimaVisita,
  esMenor = false,
  esMenorUnAno = false,
  esNinoUnoDos = false,
  esNinoTresCuatro = false,
  esNinoCincoAOnce = false,
  esAdolescente = false,
  esGestante = false,
  numeroAdicional: numeroAdicionalProp,
}: AcompanaAccionesSeguimientoProps) {
  const [acciones, setAcciones] = useState<string[]>([]);
  const [seguimiento, setSeguimiento] = useState<string[]>([]);
  const [fechaProximaVisita, setFechaProximaVisita] = useState('');
  const numeroAdicional = numeroAdicionalProp ?? (esMenor ? 1 : 0);
  const actionOptions = ACCIONES_SISA.map((accion) => ({
    value: accion.value,
    label:
      esNinoCincoAOnce && accion.value === 'verifico_suplemento'
        ? 'Se verificó cómo toma el suplemento (cantidad, técnica de administración y molestias)'
        : accion.value === 'coordino_control'
        ? esNinoCincoAOnce
          ? 'Se coordinó el control en el establecimiento de salud o una consulta médica'
          : esMenorUnAno ||
              esNinoUnoDos ||
              esNinoTresCuatro
            ? 'Se coordinó el control de crecimiento y desarrollo (CRED) o una consulta médica'
            : esMenor
              ? 'Se coordinó el control de salud del menor o una consulta médica'
              : accion.label
        : accion.label,
  }));
  const followupOptions = SEGUIMIENTO_FAMILIA.map((opcion) => ({
    value: opcion.value,
    label: opcion.label,
    disabled: opcion.value === 'cierre_plan' && !esUltimaVisita,
  }));
  const useDropdown = esAdolescente || esGestante;

  return (
    <section
      aria-labelledby={`acompana-acciones-seguimiento-${visita}`}
      className="mt-7 space-y-6"
    >
      <div className="flex items-center gap-2.5 border-b border-[#000077]/12 pb-2.5">
        <span
          className="h-5 w-1 shrink-0 rounded-full bg-[#FC7000]"
          aria-hidden="true"
        />
        <h2
          id={`acompana-acciones-seguimiento-${visita}`}
          className="font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base"
        >
          ACCIONES Y SEGUIMIENTO
        </h2>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#000077] sm:text-base">
          {23 + numeroAdicional}. Acciones realizadas por el personal de SISA en esta visita
        </legend>
        {useDropdown ? (
          <AcompanaMultiSelectDropdown
            ariaLabel="Seleccionar acciones realizadas por el personal de SISA"
            testIdPrefix={`checkbox-accion-sisa-${visita}`}
            options={actionOptions}
            selectedValues={acciones}
            onToggle={(value) =>
              toggleSelection(acciones, setAcciones, value)
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {actionOptions.map((accion) => (
              <label
                key={accion.value}
                className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]"
              >
                <input
                  type="checkbox"
                  value={accion.value}
                  checked={acciones.includes(accion.value)}
                  data-testid={`checkbox-accion-sisa-${accion.value}-${visita}`}
                  onChange={() =>
                    toggleSelection(acciones, setAcciones, accion.value)
                  }
                  className="accent-[#000077]"
                />
                {accion.label}
              </label>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#000077] sm:text-base">
          {24 + numeroAdicional}. Seguimiento acordado con la familia
        </legend>
        {useDropdown ? (
          <AcompanaMultiSelectDropdown
            ariaLabel="Seleccionar seguimiento acordado con la familia"
            testIdPrefix={`checkbox-seguimiento-familia-${visita}`}
            options={followupOptions}
            selectedValues={seguimiento}
            onToggle={(value) =>
              toggleSelection(seguimiento, setSeguimiento, value)
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {followupOptions.map((opcion) => (
              <label
                key={opcion.value}
                className={`inline-flex items-center gap-2 text-sm ${
                  opcion.disabled
                    ? 'cursor-not-allowed text-[#4D4D51]/55'
                    : 'cursor-pointer text-[#4D4D51]'
                }`}
              >
                <input
                  type="checkbox"
                  value={opcion.value}
                  checked={seguimiento.includes(opcion.value)}
                  disabled={opcion.disabled}
                  data-testid={`checkbox-seguimiento-familia-${opcion.value}-${visita}`}
                  onChange={() =>
                    toggleSelection(seguimiento, setSeguimiento, opcion.value)
                  }
                  className="accent-[#000077]"
                />
                {opcion.label}
              </label>
            ))}
          </div>
        )}
      </fieldset>

      {esUltimaVisita ? (
        <p
          data-testid={`status-ultima-visita-acompana-${visita}`}
          role="status"
          className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
        >
          Esta es la última visita de la fase Acompaña
        </p>
      ) : (
        <div className="space-y-2">
          <label
            htmlFor={`fecha-proxima-visita-acompana-${visita}`}
            className="block text-sm font-semibold text-[#000077] sm:text-base"
          >
            {25 + numeroAdicional}. Fecha de la próxima visita
          </label>
          <input
            id={`fecha-proxima-visita-acompana-${visita}`}
            data-testid={`input-fecha-proxima-visita-acompana-${visita}`}
            type="date"
            value={fechaProximaVisita}
            onChange={(event) => setFechaProximaVisita(event.target.value)}
            className="h-11 w-full max-w-xs rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
          />
        </div>
      )}
    </section>
  );
}
