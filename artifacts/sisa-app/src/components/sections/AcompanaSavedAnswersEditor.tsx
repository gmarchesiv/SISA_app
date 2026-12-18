import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetAcompanaAnemiaQueryKey,
  getListAcompanaAnemiaQueryKey,
  type AcompanaAnemia,
  type AcompanaAnemiaInput,
  useListAcompanaAnemia,
  useUpsertAcompanaAnemia,
} from '@workspace/api-client-react';
import { Check, Pencil, X } from 'lucide-react';

interface AcompanaSavedAnswersEditorProps {
  numeroCaso: string;
  onClose: () => void;
}

interface AnswerDraft {
  recibeTratamiento: boolean;
  medicamento: AcompanaAnemiaInput['medicamento'];
  otroMedicamento: string;
}

const MEDICAMENTOS: {
  value: NonNullable<AcompanaAnemia['medicamento']>;
  label: string;
}[] = [
  { value: 'albendazol', label: 'Albendazol' },
  { value: 'mebendazol', label: 'Mebendazol' },
  { value: 'otro', label: 'Otro' },
  { value: 'no_sabe', label: 'No sabe cuál' },
];

export default function AcompanaSavedAnswersEditor({
  numeroCaso,
  onClose,
}: AcompanaSavedAnswersEditorProps) {
  const queryClient = useQueryClient();
  const answersQuery = useListAcompanaAnemia(numeroCaso);
  const { mutateAsync: saveAnswers, isPending } = useUpsertAcompanaAnemia();
  const [editingVisit, setEditingVisit] = useState<number | null>(null);
  const [draft, setDraft] = useState<AnswerDraft>({
    recibeTratamiento: false,
    medicamento: null,
    otroMedicamento: '',
  });
  const [saveError, setSaveError] = useState('');

  function editAnswers(answers: AcompanaAnemia) {
    setEditingVisit(answers.visita);
    setDraft({
      recibeTratamiento: answers.recibeTratamiento === true,
      medicamento: answers.medicamento,
      otroMedicamento: answers.otroMedicamento ?? '',
    });
    setSaveError('');
  }

  async function saveEditedAnswers() {
    if (editingVisit === null) return;
    const data: AcompanaAnemiaInput = {
      recibeTratamiento: draft.recibeTratamiento,
      medicamento: draft.recibeTratamiento ? draft.medicamento : null,
      otroMedicamento:
        draft.recibeTratamiento && draft.medicamento === 'otro'
          ? draft.otroMedicamento.trim() || null
          : null,
    };

    setSaveError('');
    try {
      await saveAnswers({ numeroCaso, visita: editingVisit, data });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: getListAcompanaAnemiaQueryKey(numeroCaso),
        }),
        queryClient.invalidateQueries({
          queryKey: getGetAcompanaAnemiaQueryKey(numeroCaso, editingVisit),
        }),
      ]);
      setEditingVisit(null);
    } catch {
      setSaveError('No se pudieron guardar los cambios. Intente nuevamente.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000033]/55 p-4"
      onClick={onClose}
    >
      <section
        aria-labelledby="acompana-editar-respuestas-titulo"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#000077]/10 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="acompana-editar-respuestas-titulo"
              className="text-lg font-bold text-[#000077]"
            >
              Editar respuestas guardadas
            </h2>
            <p className="mt-1 text-sm text-[#4D4D51]">
              Tratamiento antiparasitario · {numeroCaso}
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar editor de respuestas"
            onClick={onClose}
            className="rounded-lg p-2 text-[#4D4D51] transition-colors hover:bg-[#000077]/5 hover:text-[#000077]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          {answersQuery.isLoading && (
            <p role="status" className="text-sm text-[#4D4D51]">
              Cargando respuestas guardadas…
            </p>
          )}
          {answersQuery.isError && (
            <p role="alert" className="text-sm font-medium text-[#9B1C1C]">
              No se pudieron cargar las respuestas guardadas.
            </p>
          )}
          {answersQuery.data?.length === 0 && (
            <p className="rounded-lg border border-[#000077]/10 bg-[#000077]/[0.02] px-4 py-3 text-sm text-[#4D4D51]">
              Este caso todavía no tiene respuestas guardadas para editar.
            </p>
          )}
          {answersQuery.data && answersQuery.data.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm text-[#4D4D51]">
                Seleccione una visita para editar sus respuestas guardadas.
              </p>
              {answersQuery.data.map((answers) => {
                const medication = answers.medicamento
                  ? MEDICAMENTOS.find(
                      (option) => option.value === answers.medicamento,
                    )?.label
                  : null;
                const summary =
                  answers.recibeTratamiento === false
                    ? 'No recibe tratamiento'
                    : answers.recibeTratamiento === true
                      ? `Recibe tratamiento${medication ? ` · ${medication}` : ''}${
                          answers.medicamento === 'otro' &&
                          answers.otroMedicamento
                            ? `: ${answers.otroMedicamento}`
                            : ''
                        }`
                      : 'Sin respuesta';

                return (
                  <div
                    key={answers.visita}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                      editingVisit === answers.visita
                        ? 'border-[#1367FF]/50 bg-[#1367FF]/[0.04]'
                        : 'border-[#000077]/12'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-[#000077]">
                        Visita {answers.visita}
                      </p>
                      <p className="mt-0.5 text-sm text-[#4D4D51]">
                        {summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => editAnswers(answers)}
                      className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#000077]/20 px-3 py-1.5 text-sm font-semibold text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF]/[0.05]"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      Editar
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {editingVisit !== null && (
            <fieldset className="space-y-5 rounded-xl border border-[#000077]/12 p-4 sm:p-5">
              <legend className="px-1 font-semibold text-[#000077]">
                Visita {editingVisit}
              </legend>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#000077]">
                  ¿Recibe actualmente algún tratamiento antiparasitario?
                </p>
                <div className="flex flex-wrap gap-3">
                  {[
                    { value: true, label: 'Sí' },
                    { value: false, label: 'No' },
                  ].map((option) => (
                    <label
                      key={String(option.value)}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#000077]/15 px-3 py-2 text-sm text-[#4D4D51]"
                    >
                      <input
                        type="radio"
                        name={`editar-tratamiento-${editingVisit}`}
                        checked={draft.recibeTratamiento === option.value}
                        onChange={() =>
                          setDraft((current) => ({
                            ...current,
                            recibeTratamiento: option.value,
                            medicamento: option.value
                              ? current.medicamento
                              : null,
                            otroMedicamento: option.value
                              ? current.otroMedicamento
                              : '',
                          }))
                        }
                        className="accent-[#000077]"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </div>

              {draft.recibeTratamiento && (
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-[#000077]">
                    ¿Qué medicamento antiparasitario recibe?
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {MEDICAMENTOS.map((option) => (
                      <label
                        key={option.value}
                        className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#000077]/15 px-3 py-2 text-sm text-[#4D4D51]"
                      >
                        <input
                          type="radio"
                          name={`editar-medicamento-${editingVisit}`}
                          checked={draft.medicamento === option.value}
                          onChange={() =>
                            setDraft((current) => ({
                              ...current,
                              medicamento: option.value,
                              otroMedicamento:
                                option.value === 'otro'
                                  ? current.otroMedicamento
                                  : '',
                            }))
                          }
                          className="accent-[#000077]"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                  {draft.medicamento === 'otro' && (
                    <label className="block space-y-2 text-sm font-semibold text-[#000077]">
                      <span>Especifique el medicamento</span>
                      <input
                        type="text"
                        value={draft.otroMedicamento}
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            otroMedicamento: event.target.value,
                          }))
                        }
                        className="h-11 w-full rounded-lg border border-[#4D4D51]/25 px-3.5 font-normal text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                      />
                    </label>
                  )}
                </div>
              )}

              {saveError && (
                <p role="alert" className="text-sm font-medium text-[#9B1C1C]">
                  {saveError}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingVisit(null)}
                  className="min-h-10 rounded-lg px-4 text-sm font-semibold text-[#4D4D51] transition-colors hover:bg-[#000077]/5"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => void saveEditedAnswers()}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-wait disabled:opacity-60"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {isPending ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            </fieldset>
          )}
        </div>
      </section>
    </div>
  );
}
