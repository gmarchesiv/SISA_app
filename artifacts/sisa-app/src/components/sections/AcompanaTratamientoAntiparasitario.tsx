import { useState } from 'react';

interface AcompanaTratamientoAntiparasitarioProps {
  visita: number;
}

const RESPUESTAS = [
  { value: 'albendazol', label: 'Albendazol' },
  { value: 'mebendazol', label: 'Mebendazol' },
  { value: 'otro', label: 'Otro' },
  { value: 'no_sabe', label: 'No sabe cuál' },
] as const;

export default function AcompanaTratamientoAntiparasitario({
  visita,
}: AcompanaTratamientoAntiparasitarioProps) {
  const [recibeTratamiento, setRecibeTratamiento] = useState<string | null>(
    null,
  );
  const [medicamento, setMedicamento] = useState<string | null>(null);
  const [otroMedicamento, setOtroMedicamento] = useState('');

  return (
    <section
      aria-labelledby={`acompana-tratamiento-antiparasitario-${visita}`}
      className="mt-7 space-y-5"
    >
      <div className="flex items-center gap-2.5 border-b border-[#000077]/12 pb-2.5">
        <span
          className="h-5 w-1 shrink-0 rounded-full bg-[#FC7000]"
          aria-hidden="true"
        />
        <h2
          id={`acompana-tratamiento-antiparasitario-${visita}`}
          className="font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base"
        >
          TRATAMIENTO ANTIPARASITARIO
        </h2>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#000077] sm:text-base">
          18. ¿Recibe actualmente algún tratamiento antiparasitario?
        </legend>
        <div className="flex flex-wrap gap-3">
          {[
            { value: 'si', label: 'Sí' },
            { value: 'no', label: 'No' },
          ].map((option) => (
            <label
              key={option.value}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                recibeTratamiento === option.value
                  ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                  : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
              }`}
            >
              <input
                type="radio"
                name={`tratamiento-antiparasitario-${visita}`}
                value={option.value}
                checked={recibeTratamiento === option.value}
                data-testid={`radio-tratamiento-antiparasitario-${option.value}-${visita}`}
                onChange={() => {
                  setRecibeTratamiento(option.value);
                  if (option.value === 'no') {
                    setMedicamento(null);
                    setOtroMedicamento('');
                  }
                }}
                className="accent-[#000077]"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      {recibeTratamiento === 'si' && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#000077] sm:text-base">
            19. ¿Qué medicamento antiparasitario recibe? *
          </legend>
          <div className="flex flex-wrap gap-3">
            {RESPUESTAS.map((option) => (
              <label
                key={option.value}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                  medicamento === option.value
                    ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                    : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                }`}
              >
                <input
                  type="radio"
                  name={`medicamento-antiparasitario-${visita}`}
                  value={option.value}
                  checked={medicamento === option.value}
                  data-testid={`radio-medicamento-antiparasitario-${option.value}-${visita}`}
                  onChange={() => {
                    setMedicamento(option.value);
                    if (option.value !== 'otro') setOtroMedicamento('');
                  }}
                  className="accent-[#000077]"
                />
                {option.label}
              </label>
            ))}
          </div>
          {medicamento === 'otro' && (
            <div className="space-y-2">
              <label
                htmlFor={`otro-medicamento-antiparasitario-${visita}`}
                className="block text-sm font-semibold text-[#000077]"
              >
                Especifique el medicamento
              </label>
              <input
                id={`otro-medicamento-antiparasitario-${visita}`}
                data-testid={`input-otro-medicamento-antiparasitario-${visita}`}
                type="text"
                value={otroMedicamento}
                onChange={(event) => setOtroMedicamento(event.target.value)}
                className="h-11 w-full max-w-md rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
              />
            </div>
          )}
        </fieldset>
      )}
    </section>
  );
}
