import { useState } from 'react';

interface AcompanaAlimentacionHigieneProps {
  visita: number;
  esMenor?: boolean;
  esFichaNinosPequenos?: boolean;
  omitirAsteriscos?: boolean;
  esNinoMayorDeUnAno?: boolean;
  numeroAdicional?: number;
}

const ALIMENTACION_HIGIENE_QUESTIONS = [
  {
    key: 'alimentos_hierro',
    number: 18,
    label:
      '¿Come a diario alimentos de origen animal ricos en hierro (sangrecita, hígado, bazo, pescado, carnes)?*',
    options: [
      { value: 'si', label: 'Sí' },
      { value: 'no', label: 'No' },
    ],
  },
  {
    key: 'lavado_manos',
    number: 19,
    label:
      '¿Se lavan las manos con agua y jabón antes de preparar los alimentos y antes de comer?',
    options: [
      { value: 'si', label: 'Sí' },
      { value: 'a_veces', label: 'A veces' },
      { value: 'no', label: 'No' },
    ],
  },
  {
    key: 'agua_segura',
    number: 20,
    label: '¿El agua que toma la gestante es segura (hervida o clorada)?',
    options: [
      { value: 'si', label: 'Sí' },
      { value: 'no', label: 'No' },
    ],
  },
  {
    key: 'dormitorio_limpio',
    number: 21,
    label:
      '¿El espacio donde la gestante duerme está limpio y ordenado?',
    options: [
      { value: 'si', label: 'Sí' },
      { value: 'en_parte', label: 'En parte' },
      { value: 'no', label: 'No' },
    ],
  },
] as const;

export default function AcompanaAlimentacionHigiene({
  visita,
  esMenor = false,
  esFichaNinosPequenos = false,
  omitirAsteriscos = false,
  esNinoMayorDeUnAno = false,
  numeroAdicional: numeroAdicionalProp,
}: AcompanaAlimentacionHigieneProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const numeroAdicional = numeroAdicionalProp ?? (esMenor ? 1 : 0);

  return (
    <section
      aria-labelledby={`acompana-alimentacion-higiene-${visita}`}
      className="mt-7 space-y-6"
    >
      <div className="flex items-center gap-2.5 border-b border-[#000077]/12 pb-2.5">
        <span
          className="h-5 w-1 shrink-0 rounded-full bg-[#FC7000]"
          aria-hidden="true"
        />
        <h2
          id={`acompana-alimentacion-higiene-${visita}`}
          className="font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base"
        >
          ALIMENTACIÓN E HIGIENE
        </h2>
      </div>

      {ALIMENTACION_HIGIENE_QUESTIONS.map((question) => (
        <fieldset key={question.key} className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            {question.number + numeroAdicional}.{' '}
            {esNinoMayorDeUnAno && question.key === 'alimentos_hierro'
              ? '¿Come a diario alimentos de origen animal ricos en hierro (sangrecita, hígado, bazo, pescado, carnes)?'
              : esFichaNinosPequenos && question.key === 'alimentos_hierro'
                ? '¿Come a diario alimentos de origen animal ricos en hierro (sangrecita, hígado, bazo, pescado, carnes)?'
                : omitirAsteriscos && question.key === 'alimentos_hierro'
                  ? '¿Come a diario alimentos de origen animal ricos en hierro (sangrecita, hígado, bazo, pescado, carnes)?'
              : esMenor
                ? question.label.replaceAll('la gestante', 'el menor')
                : question.label}
          </legend>
          <div className="flex flex-wrap gap-3">
            {(esFichaNinosPequenos &&
            !esNinoMayorDeUnAno &&
            question.key === 'alimentos_hierro'
              ? [
                  ...question.options,
                  {
                    value: 'todavia_no_corresponde',
                    label: 'Todavía no le corresponde (menor de 6 meses)',
                  },
                ]
              : question.options
            ).map((option) => (
              <label
                key={option.value}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                  answers[question.key] === option.value
                    ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                    : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                }`}
              >
                <input
                  type="radio"
                  name={`acompana-${question.key}-${visita}`}
                  value={option.value}
                  checked={answers[question.key] === option.value}
                  data-testid={`radio-acompana-${question.key}-${option.value}-${visita}`}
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
          {question.key === 'dormitorio_limpio' && (
            <p className="text-sm text-[#4D4D51]">
              Nota: El personal de SISA lo observa durante la visita y marca la
              respuesta.
            </p>
          )}
        </fieldset>
      ))}
    </section>
  );
}
