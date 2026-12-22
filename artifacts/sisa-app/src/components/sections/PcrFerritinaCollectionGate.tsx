export type PcrFerritinaCollectionAnswer = 'si' | 'no' | null;
export type PcrFerritinaCollectionReason =
  | 'no_acepto'
  | 'no_posible'
  | 'otro'
  | null;

export default function PcrFerritinaCollectionGate({
  id,
  questionNumber,
  reasonNumber,
  answer,
  onAnswerChange,
  reason,
  onReasonChange,
}: {
  id: string;
  questionNumber: number;
  reasonNumber: number;
  answer: PcrFerritinaCollectionAnswer;
  onAnswerChange: (value: 'si' | 'no') => void;
  reason: PcrFerritinaCollectionReason;
  onReasonChange: (value: Exclude<PcrFerritinaCollectionReason, null>) => void;
}) {
  return (
    <>
      <fieldset className="space-y-3">
        <legend className="text-sm sm:text-base font-semibold text-[#000077]">
          {questionNumber}. ¿Se tomó la muestra de PCR y ferritina?
        </legend>
        <div className="flex flex-wrap items-center gap-6">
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
                name={`se_tomo_pcr_ferritina_${id}`}
                value={option.value}
                checked={answer === option.value}
                onChange={() => onAnswerChange(option.value as 'si' | 'no')}
                className="w-5 h-5 accent-[#FC7000]"
              />
              <span className="text-sm sm:text-base text-[#4D4D51]">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {answer === 'no' && (
        <>
          <fieldset className="space-y-3">
            <legend className="text-sm sm:text-base font-semibold text-[#000077]">
              {reasonNumber}. ¿Motivo por el que no se tomó?
            </legend>
            <div className="flex flex-col gap-3">
              {[
                {
                  value: 'no_acepto',
                  label: 'La persona o el apoderado no aceptó',
                },
                { value: 'no_posible', label: 'No fue posible tomarla' },
                { value: 'otro', label: 'Otro' },
              ].map((option) => (
                <label
                  key={option.value}
                  className="inline-flex items-center gap-2.5 cursor-pointer"
                >
                  <input
                    type="radio"
                    name={`motivo_no_toma_pcr_ferritina_${id}`}
                    value={option.value}
                    checked={reason === option.value}
                    onChange={() =>
                      onReasonChange(
                        option.value as Exclude<
                          PcrFerritinaCollectionReason,
                          null
                        >,
                      )
                    }
                    className="w-5 h-5 accent-[#FC7000]"
                  />
                  <span className="text-sm sm:text-base text-[#4D4D51]">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p
            data-testid={`warning-pcr-ferritina-pendiente-${id}`}
            role="alert"
            className="rounded-lg border border-[#FC7000]/30 bg-[#FC7000]/10 px-4 py-3 text-sm font-semibold text-[#8A3D00]"
          >
            Pendiente: Falta PCR / Ferritina
          </p>
        </>
      )}
    </>
  );
}
