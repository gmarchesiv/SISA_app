import { useState } from 'react';
import AcompanaMultiSelectDropdown from '@/components/sections/AcompanaMultiSelectDropdown';

interface AcompanaSituacionHogarProps {
  visita: number;
  esMenor?: boolean;
  esAdolescente?: boolean;
  esGestante?: boolean;
  numeroAdicional?: number;
}

const SITUACIONES_HOGAR = [
  {
    value: 'enfermedad_integrante',
    label: 'Enfermedad grave o crónica de algún integrante del hogar',
  },
  {
    value: 'violencia_familiar',
    label: 'Violencia familiar (física, psicológica o sexual)',
  },
  {
    value: 'consumo_problematico',
    label: 'Consumo problemático de alcohol o drogas',
  },
  {
    value: 'falta_alimentos_ingresos',
    label: 'Falta de alimentos o de ingresos en el hogar',
  },
  {
    value: 'tristeza_ansiedad_cansancio',
    label: 'Tristeza, ansiedad o cansancio de la gestante o de quien la cuida',
  },
  {
    value: 'fallecimiento_separacion',
    label: 'Fallecimiento o separación reciente de un familiar',
  },
  {
    value: 'emergencia_desastre',
    label:
      'Emergencia o desastre que afecte la vivienda (lluvias, huaico, incendio)',
  },
  { value: 'otra', label: 'Otra' },
  { value: 'ninguna', label: 'Ninguna' },
] as const;

export default function AcompanaSituacionHogar({
  visita,
  esMenor = false,
  esAdolescente = false,
  esGestante = false,
  numeroAdicional: numeroAdicionalProp,
}: AcompanaSituacionHogarProps) {
  const [situaciones, setSituaciones] = useState<string[]>([]);
  const [otraSituacion, setOtraSituacion] = useState('');
  const numeroAdicional = numeroAdicionalProp ?? (esMenor ? 1 : 0);
  const situationOptions = SITUACIONES_HOGAR.map((situacion) => ({
    value: situacion.value,
    label:
      esMenor && situacion.value === 'tristeza_ansiedad_cansancio'
        ? 'Tristeza, ansiedad o cansancio del menor o de quien lo cuida'
        : situacion.label,
  }));
  const useDropdown = esAdolescente || esGestante;

  function toggleSituacion(value: string) {
    setSituaciones((current) =>
      current.includes(value)
        ? current.filter((situacion) => situacion !== value)
        : [...current, value],
    );
  }

  return (
    <section
      aria-labelledby={`acompana-situacion-hogar-${visita}`}
      className="mt-7 space-y-5"
    >
      <div className="flex items-center gap-2.5 border-b border-[#000077]/12 pb-2.5">
        <span
          className="h-5 w-1 shrink-0 rounded-full bg-[#FC7000]"
          aria-hidden="true"
        />
        <h2
          id={`acompana-situacion-hogar-${visita}`}
          className="font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base"
        >
          SITUACIÓN DEL HOGAR
        </h2>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#000077] sm:text-base">
          {22 + numeroAdicional}. ¿Se identificó alguna de estas situaciones en el hogar?
        </legend>
        {useDropdown ? (
          <AcompanaMultiSelectDropdown
            ariaLabel="Seleccionar situaciones identificadas en el hogar"
            testIdPrefix={`checkbox-situacion-hogar-${visita}`}
            options={situationOptions}
            selectedValues={situaciones}
            onToggle={toggleSituacion}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {situationOptions.map((situacion) => (
              <label
                key={situacion.value}
                className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]"
              >
                <input
                  type="checkbox"
                  value={situacion.value}
                  checked={situaciones.includes(situacion.value)}
                  data-testid={`checkbox-situacion-hogar-${situacion.value}-${visita}`}
                  onChange={() => toggleSituacion(situacion.value)}
                  className="accent-[#000077]"
                />
                {situacion.label}
              </label>
            ))}
          </div>
        )}
        {situaciones.includes('otra') && (
          <div className="space-y-2">
            <label
              htmlFor={`acompana-otra-situacion-hogar-${visita}`}
              className="block text-sm font-semibold text-[#000077]"
            >
              Describa otra situación
            </label>
            <input
              id={`acompana-otra-situacion-hogar-${visita}`}
              data-testid={`input-otra-situacion-hogar-${visita}`}
              type="text"
              value={otraSituacion}
              onChange={(event) => setOtraSituacion(event.target.value)}
              className="h-11 w-full rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
            />
          </div>
        )}
      </fieldset>

      <p className="text-sm leading-relaxed text-[#4D4D51]">
        Nota: el personal de SISA observa o lo que la familia cuenta. No se
        pregunta frente a los menores del hogar. En casos de violencia familiar,
        se informa de inmediato a la jefatura para su derivación.
      </p>
    </section>
  );
}
