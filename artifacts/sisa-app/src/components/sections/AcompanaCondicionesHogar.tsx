import { useState } from 'react';

interface AcompanaCondicionesHogarProps {
  active: boolean;
  esMenor?: boolean;
  esAdolescente?: boolean;
  numeroAdicional?: number;
}

const HOUSEHOLD_RADIO_QUESTIONS = [
  {
    key: 'paredes',
    number: 26,
    label: 'Material predominante de las paredes de la vivienda',
    options: [
      { value: 'ladrillo_cemento', label: 'Ladrillo o cemento' },
      { value: 'adobe_tapia', label: 'Adobe o tapia' },
      { value: 'madera', label: 'Madera' },
      { value: 'quincha_estera_otro', label: 'Quincha, estera u otro' },
    ],
  },
  {
    key: 'piso',
    number: 27,
    label: 'Material predominante del piso',
    options: [
      { value: 'cemento_loseta', label: 'Cemento o loseta' },
      { value: 'madera', label: 'Madera' },
      { value: 'tierra', label: 'Tierra' },
      { value: 'otro', label: 'Otro' },
    ],
  },
  {
    key: 'agua',
    number: 28,
    label: 'Abastecimiento de agua del hogar *',
    options: [
      {
        value: 'red_dentro',
        label: 'Red pública dentro de la vivienda',
      },
      {
        value: 'red_fuera',
        label: 'Red pública fuera de la vivienda (pilón o grifo)',
      },
      {
        value: 'cisterna_pozo_rio',
        label: 'Camión cisterna, pozo, río o acequia',
      },
      { value: 'otro', label: 'Otro' },
    ],
  },
  {
    key: 'servicio_higienico',
    number: 29,
    label: 'Servicio higiénico del hogar',
    options: [
      { value: 'red_publica', label: 'Conectado a la red pública' },
      { value: 'pozo_letrina', label: 'Pozo séptico o letrina' },
      { value: 'sin_servicio', label: 'Sin servicio higiénico' },
      { value: 'otro', label: 'Otro' },
    ],
  },
  {
    key: 'seguro',
    number: 33,
    label: 'Seguro de salud de la gestante',
    options: [
      { value: 'sis', label: 'SIS' },
      { value: 'essalud', label: 'EsSalud' },
      { value: 'otro_seguro', label: 'Otro seguro' },
      { value: 'ninguno', label: 'Ninguno' },
    ],
  },
  {
    key: 'tiempo_traslado',
    number: 35,
    label: 'Tiempo de traslado al establecimiento de salud más cercano',
    options: [
      { value: 'menos_30', label: 'Menos de 30 minutos' },
      { value: '30_60', label: '30 a 60 minutos' },
      { value: 'mas_60', label: 'Más de 60 minutos' },
    ],
  },
] as const;

const HOUSEHOLD_COUNT_QUESTIONS = [
  {
    key: 'personas',
    number: 30,
    label: 'Número de personas que viven en el hogar',
  },
  {
    key: 'menores_cinco',
    number: 31,
    label: 'Número de menores de 5 años en el hogar',
  },
  {
    key: 'habitaciones',
    number: 32,
    label: 'Número de habitaciones que se usan para dormir',
  },
] as const;

const SOCIAL_PROGRAMS = [
  { value: 'juntos', label: 'Juntos' },
  { value: 'cuna_mas', label: 'Cuna Más' },
  { value: 'vaso_leche', label: 'Vaso de Leche' },
  { value: 'otro', label: 'Otro' },
  { value: 'ninguno', label: 'Ninguno' },
] as const;

const ADOLESCENT_SOCIAL_PROGRAMS = [
  { value: 'juntos', label: 'Juntos' },
  { value: 'vaso_leche', label: 'Vaso de Leche' },
  { value: 'cuna_mas', label: 'Cuna Más' },
  { value: 'ninguno', label: 'Ninguno' },
  { value: 'otro', label: 'Otro' },
] as const;

const CAREGIVER_OPTIONS = [
  { value: 'madre', label: 'Madre' },
  { value: 'otro_familiar', label: 'Otro familiar' },
  { value: 'padre', label: 'Padre' },
  { value: 'otra_persona', label: 'Otra persona' },
  { value: 'abuela_abuelo', label: 'Abuela o abuelo' },
] as const;

const ADOLESCENT_INSURANCE_OPTIONS = [
  { value: 'sis', label: 'SIS' },
  { value: 'essalud', label: 'EsSalud' },
  { value: 'otro_seguro', label: 'Otro seguro' },
  { value: 'ninguno', label: 'Ninguno' },
] as const;

const TRANSPORT_TIME_OPTIONS = [
  { value: 'menos_30', label: 'Menos de 30 minutos' },
  { value: '30_60', label: '30 a 60 minutos' },
  { value: 'mas_60', label: 'Más de 60 minutos' },
] as const;

const optionLabelClass =
  'inline-flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]';

export default function AcompanaCondicionesHogar({
  active,
  esMenor = false,
  esAdolescente = false,
  numeroAdicional: numeroAdicionalProp,
}: AcompanaCondicionesHogarProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [counts, setCounts] = useState<Record<string, string>>({
    personas: '',
    menores_cinco: '',
    habitaciones: '',
  });
  const [socialPrograms, setSocialPrograms] = useState<string[]>([]);
  const [caregiver, setCaregiver] = useState('');
  const [adolescentInsurance, setAdolescentInsurance] = useState('');
  const [otherSocialProgram, setOtherSocialProgram] = useState('');
  const [transportTime, setTransportTime] = useState('');
  const numeroAdicional = numeroAdicionalProp ?? (esMenor ? 1 : 0);
  const isRemovedAdolescentQuestion = (number: number) =>
    esAdolescente && number >= 35 && number <= 38;
  const visibleRadioQuestions = HOUSEHOLD_RADIO_QUESTIONS.filter((question) => {
    const displayedNumber = question.number + numeroAdicional;
    return !isRemovedAdolescentQuestion(displayedNumber);
  });
  const showSocialPrograms = !isRemovedAdolescentQuestion(
    34 + numeroAdicional,
  );
  const showGpsLocation = !isRemovedAdolescentQuestion(
    36 + numeroAdicional,
  );

  function updateCount(key: string, value: string) {
    if (/^\d*$/.test(value)) {
      setCounts((current) => ({ ...current, [key]: value }));
    }
  }

  function toggleSocialProgram(value: string) {
    setSocialPrograms((current) =>
      current.includes(value)
        ? current.filter((program) => program !== value)
        : [...current, value],
    );
  }

  return (
    <fieldset
      disabled={!active}
      aria-disabled={!active}
      aria-label="Condiciones del hogar"
      className={`mt-7 space-y-6 rounded-2xl border p-5 transition-colors sm:p-6 ${
        active
          ? 'border-[#000077]/15 bg-white'
          : 'border-gray-200 bg-gray-100 opacity-60'
      }`}
    >
      <legend className="px-2 font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base">
        CONDICIONES DEL HOGAR (SOLO EN LA VISITA 1)
      </legend>

      {visibleRadioQuestions.map((question) => (
        <fieldset key={question.key} className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            {question.number + numeroAdicional}.{' '}
            {esMenor && question.key === 'seguro'
              ? 'Seguro de salud del menor'
              : question.label}
          </legend>
          <div className="flex flex-col gap-3">
            {question.options.map((option) => (
              <label key={option.value} className={optionLabelClass}>
                <input
                  type="radio"
                  name={`acompana-hogar-${question.key}`}
                  value={option.value}
                  checked={answers[question.key] === option.value}
                  data-testid={`radio-acompana-hogar-${question.key}-${option.value}`}
                  onChange={() =>
                    setAnswers((current) => ({
                      ...current,
                      [question.key]: option.value,
                    }))
                  }
                  className="accent-[#000077]"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      {HOUSEHOLD_COUNT_QUESTIONS.map((question) => (
        <div key={question.key} className="space-y-3">
          <label
            htmlFor={`acompana-hogar-${question.key}`}
            className="block text-sm font-semibold text-[#000077] sm:text-base"
          >
            {question.number + numeroAdicional}. {question.label}
          </label>
          <input
            id={`acompana-hogar-${question.key}`}
            data-testid={`input-acompana-hogar-${question.key}`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={counts[question.key] ?? ''}
            onChange={(event) => updateCount(question.key, event.target.value)}
            className="h-11 w-full max-w-xs rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
          />
        </div>
      ))}

      {showSocialPrograms && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            {34 + numeroAdicional}. Programas sociales que recibe el hogar
          </legend>
          <div className="flex flex-col gap-3">
            {SOCIAL_PROGRAMS.map((program) => (
              <label key={program.value} className={optionLabelClass}>
                <input
                  type="checkbox"
                  value={program.value}
                  checked={socialPrograms.includes(program.value)}
                  data-testid={`checkbox-programa-social-${program.value}`}
                  onChange={() => toggleSocialProgram(program.value)}
                  className="accent-[#000077]"
                />
                {program.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {esAdolescente && (
        <>
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[#000077] sm:text-base">
              35. Cuidador principal del adolescente
            </legend>
            <div className="flex flex-col gap-3">
              {CAREGIVER_OPTIONS.map((option) => (
                <label key={option.value} className={optionLabelClass}>
                  <input
                    type="radio"
                    name="acompana-cuidador-principal-adolescente"
                    value={option.value}
                    checked={caregiver === option.value}
                    data-testid={`radio-cuidador-principal-${option.value}`}
                    onChange={() => setCaregiver(option.value)}
                    className="accent-[#000077]"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[#000077] sm:text-base">
              36. Seguro de salud del adolescente
            </legend>
            <div className="flex flex-wrap gap-3">
              {ADOLESCENT_INSURANCE_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]"
                >
                  <input
                    type="radio"
                    name="acompana-seguro-adolescente"
                    value={option.value}
                    checked={adolescentInsurance === option.value}
                    data-testid={`radio-seguro-adolescente-${option.value}`}
                    onChange={() => setAdolescentInsurance(option.value)}
                    className="accent-[#000077]"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[#000077] sm:text-base">
              37. Programas sociales que recibe el hogar *
            </legend>
            <details className="w-full max-w-md rounded-lg border border-[#4D4D51]/25 bg-white">
              <summary
                aria-label="Seleccionar programas sociales"
                className="cursor-pointer px-3.5 py-3 text-sm text-[#000077]"
              >
                {socialPrograms.length > 0
                  ? ADOLESCENT_SOCIAL_PROGRAMS.filter((program) =>
                      socialPrograms.includes(program.value),
                    )
                      .map((program) => program.label)
                      .join(', ')
                  : 'Seleccionar una o más opciones'}
              </summary>
              <div className="space-y-3 border-t border-[#000077]/10 px-3.5 py-3">
                {ADOLESCENT_SOCIAL_PROGRAMS.map((program) => (
                  <label
                    key={program.value}
                    className="flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]"
                  >
                    <input
                      type="checkbox"
                      value={program.value}
                      checked={socialPrograms.includes(program.value)}
                      data-testid={`checkbox-programa-social-adolescente-${program.value}`}
                      onChange={() => toggleSocialProgram(program.value)}
                      className="accent-[#000077]"
                    />
                    {program.label}
                  </label>
                ))}
              </div>
            </details>
            {socialPrograms.includes('otro') && (
              <div className="space-y-2">
                <label
                  htmlFor="programa-social-otro-adolescente"
                  className="block text-sm font-semibold text-[#000077]"
                >
                  Especifique otro programa social
                </label>
                <input
                  id="programa-social-otro-adolescente"
                  data-testid="input-programa-social-otro-adolescente"
                  type="text"
                  value={otherSocialProgram}
                  onChange={(event) =>
                    setOtherSocialProgram(event.target.value)
                  }
                  className="h-11 w-full max-w-md rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                />
              </div>
            )}
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[#000077] sm:text-base">
              38. Tiempo de traslado al establecimiento de salud más cercano *
            </legend>
            <div className="flex flex-col gap-3">
              {TRANSPORT_TIME_OPTIONS.map((option) => (
                <label key={option.value} className={optionLabelClass}>
                  <input
                    type="radio"
                    name="acompana-tiempo-traslado-adolescente"
                    value={option.value}
                    checked={transportTime === option.value}
                    data-testid={`radio-tiempo-traslado-adolescente-${option.value}`}
                    onChange={() => setTransportTime(option.value)}
                    className="accent-[#000077]"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#000077]">
              39. Ubicación de la vivienda (coordenadas)
            </p>
            <p className="text-sm text-[#4D4D51]">
              Funcionalidad GPS aún no habilitada
            </p>
          </div>
        </>
      )}

      {showGpsLocation && (
        <p
          data-testid="text-ubicacion-vivienda-gps-disabled"
          className="text-sm font-semibold text-[#000077]"
        >
          {36 + numeroAdicional}. Ubicación de la vivienda: funcionalidad GPS no
          habilitada
        </p>
      )}
    </fieldset>
  );
}
