import { useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  getListClientesQueryKey,
  useCreateCliente,
  useDeleteCliente,
  useListClientes,
  useUpdateCliente,
  type Cliente,
} from '@workspace/api-client-react';

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; cliente: Cliente }
  | { type: 'delete'; cliente: Cliente }
  | null;

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function ClientesAdmin() {
  const queryClient = useQueryClient();
  const clientesQuery = useListClientes();
  const createCliente = useCreateCliente();
  const updateCliente = useUpdateCliente();
  const deleteCliente = useDeleteCliente();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [razonSocial, setRazonSocial] = useState('');
  const [ruc, setRuc] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const saving = createCliente.isPending || updateCliente.isPending;
  const deleting = deleteCliente.isPending;

  function openCreateDialog() {
    setRazonSocial('');
    setRuc('');
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'create' });
  }

  function openEditDialog(cliente: Cliente) {
    setRazonSocial(cliente.razonSocial);
    setRuc(cliente.ruc);
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'edit', cliente });
  }

  function closeDialog() {
    setDialog(null);
    setDialogError('');
  }

  async function saveCliente(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialog || (dialog.type !== 'create' && dialog.type !== 'edit')) return;

    const data = {
      razonSocial: razonSocial.trim(),
      ruc: ruc.trim(),
    };
    if (!data.razonSocial) {
      setDialogError('Ingrese la razón social.');
      return;
    }
    if (!/^\d{11}$/.test(data.ruc)) {
      setDialogError('El RUC debe tener exactamente 11 dígitos.');
      return;
    }

    setDialogError('');
    try {
      if (dialog.type === 'edit') {
        await updateCliente.mutateAsync({ id: dialog.cliente.id, data });
        setStatusMessage('Cliente actualizado.');
      } else {
        await createCliente.mutateAsync({ data });
        setStatusMessage('Cliente creado.');
      }
      await queryClient.invalidateQueries({
        queryKey: getListClientesQueryKey(),
      });
      closeDialog();
    } catch (error) {
      setDialogError(
        getErrorMessage(error, 'No se pudo guardar el cliente.'),
      );
    }
  }

  async function confirmDelete() {
    if (dialog?.type !== 'delete') return;
    setDialogError('');
    try {
      await deleteCliente.mutateAsync({ id: dialog.cliente.id });
      await queryClient.invalidateQueries({
        queryKey: getListClientesQueryKey(),
      });
      setStatusMessage('Cliente eliminado.');
      closeDialog();
    } catch (error) {
      setDialogError(
        getErrorMessage(error, 'No se pudo eliminar el cliente.'),
      );
    }
  }

  const clientes = clientesQuery.data ?? [];

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Clientes registrados
          </h2>
          <p className="mt-1 text-sm text-[#4D4D51]">
            Administre la razón social y el RUC de cada cliente.
          </p>
        </div>
        <button
          type="button"
          data-testid="button-create-cliente"
          onClick={openCreateDialog}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Crear cliente
        </button>
      </div>

      {statusMessage && (
        <p className="text-sm font-medium text-[#000077]" role="status">
          {statusMessage}
        </p>
      )}
      {clientesQuery.isLoading && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          Cargando clientes...
        </p>
      )}
      {clientesQuery.isError && (
        <div className="rounded-xl border border-[#FC7000]/30 bg-white p-4">
          <p className="text-sm text-[#FC7000]" role="alert">
            No se pudieron cargar los clientes: {clientesQuery.error.message}
          </p>
          <button
            type="button"
            onClick={() => void clientesQuery.refetch()}
            className="mt-3 text-sm font-semibold text-[#000077] underline"
          >
            Reintentar
          </button>
        </div>
      )}
      {clientesQuery.isSuccess && clientes.length === 0 && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          No hay clientes registrados.
        </p>
      )}
      {clientesQuery.isSuccess && clientes.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Razón Social
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  RUC
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000077]/10">
              {clientes.map((cliente) => (
                <tr key={cliente.id} className="text-[#4D4D51]">
                  <td className="px-4 py-3 font-mono text-[#000077]">
                    {cliente.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#000077]">
                    {cliente.razonSocial}
                  </td>
                  <td className="px-4 py-3 font-mono">{cliente.ruc}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        title="Editar"
                        aria-label={`Editar ${cliente.razonSocial}`}
                        data-testid={`button-edit-cliente-${cliente.id}`}
                        onClick={() => openEditDialog(cliente)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#000077]/15 bg-white text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title="Eliminar"
                        aria-label={`Eliminar ${cliente.razonSocial}`}
                        data-testid={`button-delete-cliente-${cliente.id}`}
                        onClick={() => {
                          setDialogError('');
                          setDialog({ type: 'delete', cliente });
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

      {(dialog?.type === 'create' || dialog?.type === 'edit') && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000077]/35 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) closeDialog();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cliente-form-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="cliente-form-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              {dialog.type === 'edit' ? 'Editar cliente' : 'Crear cliente'}
            </h2>
            <form onSubmit={saveCliente} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="cliente-razon-social"
                  className="block text-sm font-semibold text-[#000077]"
                >
                  Razón Social
                </label>
                <input
                  id="cliente-razon-social"
                  data-testid="input-cliente-razon-social"
                  type="text"
                  required
                  maxLength={200}
                  value={razonSocial}
                  onChange={(event) => setRazonSocial(event.target.value)}
                  className="h-11 w-full rounded-lg border border-[#4D4D51]/25 px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="cliente-ruc"
                  className="block text-sm font-semibold text-[#000077]"
                >
                  RUC
                </label>
                <input
                  id="cliente-ruc"
                  data-testid="input-cliente-ruc"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  maxLength={11}
                  pattern="[0-9]{11}"
                  title="Ingrese exactamente 11 dígitos."
                  value={ruc}
                  onChange={(event) =>
                    setRuc(event.target.value.replace(/\D/g, '').slice(0, 11))
                  }
                  className="h-11 w-full rounded-lg border border-[#4D4D51]/25 px-3.5 font-mono text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                />
              </div>
              {dialogError && (
                <p className="text-sm text-[#FC7000]" role="alert">
                  {dialogError}
                </p>
              )}
              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={saving}
                  className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-wait disabled:opacity-60"
                >
                  {saving ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {dialog?.type === 'delete' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000077]/35 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cliente-delete-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="cliente-delete-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Eliminar cliente
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#4D4D51]">
              ¿Desea eliminar a{' '}
              <span className="font-semibold text-[#000077]">
                {dialog.cliente.razonSocial}
              </span>
              ? Esta acción no se puede deshacer.
            </p>
            {dialogError && (
              <p className="mt-3 text-sm text-[#FC7000]" role="alert">
                {dialogError}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDialog}
                disabled={deleting}
                className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                data-testid="button-confirm-delete-cliente"
                onClick={() => void confirmDelete()}
                disabled={deleting}
                className="h-10 rounded-lg bg-[#FC7000] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#d95e00] disabled:cursor-wait disabled:opacity-60"
              >
                {deleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
