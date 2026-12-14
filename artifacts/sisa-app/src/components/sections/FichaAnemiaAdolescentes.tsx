import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

interface FichaAnemiaAdolescentesProps {
  participantName?: string;
  participantAge?: number | null;
  onBack: () => void;
}

export default function FichaAnemiaAdolescentes({
  participantName,
  participantAge,
  onBack,
}: FichaAnemiaAdolescentesProps) {
  const [tomaSuplementoHierro, setTomaSuplementoHierro] = useState<
    'si' | 'no' | null
  >(null);
  const [diagnosticoPrevioAnemia, setDiagnosticoPrevioAnemia] = useState<
    'si' | 'no' | 'no_sabe' | null
  >(null);

  return (
    <div className="py-6 w-full max-w-3xl">
      <div className="mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-1.5 -ml-3 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a datos del participante</span>
        </button>
      </div>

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
              1. ¿Toma suplemento de hierro?{' '}
              <span className="text-[#FC7000]" aria-hidden="true">
                *
              </span>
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
              2. ¿Le han dicho antes que tiene anemia?{' '}
              <span className="text-[#FC7000]" aria-hidden="true">
                *
              </span>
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
        </div>
      </form>
    </div>
  );
}
