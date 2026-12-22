import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  getListCampanasQueryKey,
  getListProgramasQueryKey,
  useCreatePrograma,
  useDeletePrograma,
  useListProgramas,
  useUpdatePrograma,
  type Programa,
} from '@workspace/api-client-react';

export default function ProgramasAdmin() {
  const queryClient = useQueryClient();
  const programasQuery = useListProgramas();
  const createPrograma = useCreatePrograma();
  const updatePrograma = useUpdatePrograma();
  const deletePrograma = useDeletePrograma();
  const programas = programasQuery.data ?? [];
  const [creatingProgram, setCreatingProgram] = useState(false);
  const [newProgramName, setNewProgramName] = useState('');
  const [editingProgram, setEditingProgram] = useState<Programa | null>(null);
  const [deletingProgram, setDeletingProgram] = useState<Programa | null>(null);
  const [editName, setEditName] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  function getErrorMessage(error: unknown, fallback: string) {
    if (
      error &&
      typeof error === 'object' &&
      'data' in error &&
      error.data &&
      typeof error.data === 'object' &&
      'error' in error.data &&
      typeof error.data.error === 'string'
    ) {
      return error.data.error;
    }
    return error instanceof Error ? error.message : fallback;
  }

  function openEdit(programa: Programa) {
    setEditingProgram(programa);
    setEditName(programa.programa);
    setActionError('');
  }

  function openCreate() {
    setNewProgramName('');
    setActionError('');
    setCreatingProgram(true);
  }

  async function createProgram(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nombre = newProgramName.trim();
    if (!nombre) {
      setActionError('Ingrese el nombre del programa.');
      return;
    }

    setActionError('');
    try {
      await createPrograma.mutateAsync({ data: { programa: nombre } });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getListProgramasQueryKey() }),
        queryClient.invalidateQueries({ queryKey: getListCampanasQueryKey() }),
      ]);
      setCreatingProgram(false);
      setNewProgramName('');
      setStatusMessage('Programa creado.');
    } catch (error) {
      setActionError(getErrorMessage(error, 'No se pudo crear el programa.'));
    }
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingProgram) return;
    const nombre = editName.trim();
    if (!nombre) {
      setActionError('Ingrese el nombre del programa.');
      return;
    }

    setActionError('');
    try {
      await updatePrograma.mutateAsync({
        id: editingProgram.id,
        data: { programa: nombre },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getListProgramasQueryKey() }),
        queryClient.invalidateQueries({ queryKey: getListCampanasQueryKey() }),
      ]);
      setEditingProgram(null);
      setStatusMessage('Programa actualizado.');
    } catch (error) {
      setActionError(getErrorMessage(error, 'No se pudo actualizar el programa.'));
    }
  }

  async function confirmDelete() {
    if (!deletingProgram) return;
    setActionError('');
    try {
      await deletePrograma.mutateAsync({ id: deletingProgram.id });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getListProgramasQueryKey() }),
        queryClient.invalidateQueries({ queryKey: getListCampanasQueryKey() }),
      ]);
      setDeletingProgram(null);
      setStatusMessage('Programa eliminado.');
    } catch (error) {
      setActionError(getErrorMessage(error, 'No se pudo eliminar el programa.'));
    }
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Programas registrados
          </h2>
        </div>
        <button
          type="button"
          data-testid="button-create-programa"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Crear programa
        </button>
      </div>

      {statusMessage && (
        <p className="text-sm font-medium text-[#000077]" role="status">
          {statusMessage}
        </p>
      )}

      {programasQuery.isLoading && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          Cargando programas...
        </p>
      )}
      {programasQuery.isError && (
        <div className="rounded-xl border border-[#FC7000]/30 bg-white p-4">
          <p className="text-sm text-[#FC7000]" role="alert">
            No se pudieron cargar los programas: {programasQuery.error.message}
          </p>
          <button
            type="button"
            onClick={() => void programasQuery.refetch()}
            className="mt-3 text-sm font-semibold text-[#000077] underline"
          >
            Reintentar
          </button>
        </div>
      )}
      {programasQuery.isSuccess && programas.length === 0 && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          No hay programas registrados.
        </p>
      )}
      {programasQuery.isSuccess && programas.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Programa
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000077]/10">
              {programas.map((programa) => (
                <tr key={programa.id} className="text-[#4D4D51]">
                  <td className="px-4 py-3 font-mono text-[#000077]">
                    {programa.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#000077]">
                    {programa.programa}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        title="Editar"
                        aria-label={`Editar programa ${programa.programa}`}
                        data-testid={`button-edit-programa-${programa.id}`}
                        onClick={() => openEdit(programa)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#000077]/15 bg-white text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title="Eliminar"
                        aria-label={`Eliminar programa ${programa.programa}`}
                        data-testid={`button-delete-programa-${programa.id}`}
                        onClick={() => {
                          setActionError('');
                          setDeletingProgram(programa);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#000077]/15 bg-white text-[#4D4D51] transition-colors hover:border-[#FC7000] hover:bg-[#FC7000] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {creatingProgram && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000077]/35 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="programa-create-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="programa-create-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Crear programa
            </h2>
            <form className="mt-4 space-y-4" onSubmit={createProgram}>
              <label className="block text-sm font-semibold text-[#000077]">
                Programa
                <input
                  autoFocus
                  value={newProgramName}
                  onChange={(event) => setNewProgramName(event.target.value)}
                  maxLength={200}
                  className="mt-1 h-10 w-full rounded-lg border border-[#000077]/20 px-3 text-sm font-normal text-[#4D4D51] outline-none focus:border-[#1367FF]"
                />
              </label>
              {actionError && (
                <p className="text-sm text-[#FC7000]" role="alert">
                  {actionError}
                </p>
              )}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCreatingProgram(false);
                    setActionError('');
                  }}
                  disabled={createPrograma.isPending}
                  className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  data-testid="button-save-programa"
                  disabled={createPrograma.isPending}
                  className="h-10 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-wait disabled:opacity-60"
                >
                  {createPrograma.isPending ? 'Guardando...' : 'Guardar programa'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {editingProgram && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000077]/35 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="programa-edit-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="programa-edit-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Editar programa
            </h2>
            <form className="mt-4 space-y-4" onSubmit={saveEdit}>
              <label className="block text-sm font-semibold text-[#000077]">
                Programa
                <input
                  autoFocus
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                  maxLength={200}
                  className="mt-1 h-10 w-full rounded-lg border border-[#000077]/20 px-3 text-sm font-normal text-[#4D4D51] outline-none focus:border-[#1367FF]"
                />
              </label>
              {actionError && (
                <p className="text-sm text-[#FC7000]" role="alert">
                  {actionError}
                </p>
              )}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProgram(null);
                    setActionError('');
                  }}
                  disabled={updatePrograma.isPending}
                  className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={updatePrograma.isPending}
                  className="h-10 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-wait disabled:opacity-60"
                >
                  {updatePrograma.isPending ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {deletingProgram && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000077]/35 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="programa-delete-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="programa-delete-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Eliminar programa
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#4D4D51]">
              ¿Desea eliminar el programa{' '}
              <span className="font-semibold text-[#000077]">
                {deletingProgram.programa}
              </span>
              ? Los programas vinculados a campañas no se pueden eliminar.
            </p>
            {actionError && (
              <p className="mt-3 text-sm text-[#FC7000]" role="alert">
                {actionError}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeletingProgram(null);
                  setActionError('');
                }}
                disabled={deletePrograma.isPending}
                className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                data-testid="button-confirm-delete-programa"
                onClick={() => void confirmDelete()}
                disabled={deletePrograma.isPending}
                className="h-10 rounded-lg bg-[#FC7000] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#d95e00] disabled:cursor-wait disabled:opacity-60"
              >
                {deletePrograma.isPending ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
