import { useMemo, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  getListUnidadesQueryKey,
  useCreateUnidad,
  useDeleteUnidad,
  useListClientes,
  useListUbigeoCatalogos,
  useListUnidades,
  useUpdateUnidad,
  type Unidad,
} from '@workspace/api-client-react';

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; unidad: Unidad }
  | { type: 'delete'; unidad: Unidad }
  | null;

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function UnidadesAdmin() {
  const queryClient = useQueryClient();
  const unidadesQuery = useListUnidades();
  const clientesQuery = useListClientes();
  const ubigeoQuery = useListUbigeoCatalogos();
  const createUnidad = useCreateUnidad();
  const updateUnidad = useUpdateUnidad();
  const deleteUnidad = useDeleteUnidad();

  const [dialog, setDialog] = useState<DialogState>(null);
  const [idCliente, setIdCliente] = useState('');
  const [unidadNombre, setUnidadNombre] = useState('');
  const [idDepartamento, setIdDepartamento] = useState('');
  const [idProvincia, setIdProvincia] = useState('');
  const [idDistrito, setIdDistrito] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const saving = createUnidad.isPending || updateUnidad.isPending;
  const deleting = deleteUnidad.isPending;

  const clientes = clientesQuery.data ?? [];
  const departamentos = ubigeoQuery.data?.departamentos ?? [];
  const provincias = ubigeoQuery.data?.provincias ?? [];
  const distritos = ubigeoQuery.data?.distritos ?? [];

  const clienteById = useMemo(
    () => new Map(clientes.map((c) => [c.id, c.razonSocial])),
    [clientes],
  );
  const departamentoById = useMemo(
    () => new Map(departamentos.map((d) => [d.id, d.nombre])),
    [departamentos],
  );
  const provinciaById = useMemo(
    () => new Map(provincias.map((p) => [p.id, p.nombre])),
    [provincias],
  );
  const distritoById = useMemo(
    () => new Map(distritos.map((d) => [d.id, d.nombre])),
    [distritos],
  );

  const selectedDepId = Number(idDepartamento) || 0;
  const selectedProvId = Number(idProvincia) || 0;

  const provinciasFiltradas = selectedDepId
    ? provincias.filter((p) => p.departamentoId === selectedDepId)
    : [];
  const distritosFiltrados = selectedProvId
    ? distritos.filter((d) => d.provinciaId === selectedProvId)
    : [];

  function openCreateDialog() {
    setIdCliente('');
    setUnidadNombre('');
    setIdDepartamento('');
    setIdProvincia('');
    setIdDistrito('');
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'create' });
  }

  function openEditDialog(item: Unidad) {
    setIdCliente(String(item.idCliente));
    setUnidadNombre(item.unidad);
    setIdDepartamento(String(item.idDepartamento));
    setIdProvincia(String(item.idProvincia));
    setIdDistrito(String(item.idDistrito));
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'edit', unidad: item });
  }

  function closeDialog() {
    setDialog(null);
    setDialogError('');
  }

  async function saveUnidad(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialog || (dialog.type !== 'create' && dialog.type !== 'edit')) return;

    const parsedCliente = Number(idCliente);
    const parsedDep = Number(idDepartamento);
    const parsedProv = Number(idProvincia);
    const parsedDist = Number(idDistrito);
    const nombreLimpio = unidadNombre.trim();

    if (!parsedCliente) {
      setDialogError('Seleccione un cliente.');
      return;
    }
    if (!nombreLimpio) {
      setDialogError('Ingrese el nombre de la unidad.');
      return;
    }
    if (!parsedDep || !parsedProv || !parsedDist) {
      setDialogError('Seleccione departamento, provincia y distrito.');
      return;
    }

    const data = {
      idCliente: parsedCliente,
      unidad: nombreLimpio,
      idDepartamento: parsedDep,
      idProvincia: parsedProv,
      idDistrito: parsedDist,
    };

    setDialogError('');
    try {
      if (dialog.type === 'edit') {
        await updateUnidad.mutateAsync({ id: dialog.unidad.id, data });
        setStatusMessage('Unidad de negocio actualizada.');
      } else {
        await createUnidad.mutateAsync({ data });
        setStatusMessage('Unidad de negocio creada.');
      }
      await queryClient.invalidateQueries({
        queryKey: getListUnidadesQueryKey(),
      });
      closeDialog();
    } catch (error) {
      setDialogError(
        getErrorMessage(error, 'No se pudo guardar la unidad de negocio.'),
      );
    }
  }

  async function confirmDelete() {
    if (dialog?.type !== 'delete') return;
    setDialogError('');
    try {
      await deleteUnidad.mutateAsync({ id: dialog.unidad.id });
      await queryClient.invalidateQueries({
        queryKey: getListUnidadesQueryKey(),
      });
      setStatusMessage('Unidad de negocio eliminada.');
      closeDialog();
    } catch (error) {
      setDialogError(
        getErrorMessage(error, 'No se pudo eliminar la unidad de negocio.'),
      );
    }
  }

  const unidades = unidadesQuery.data ?? [];

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Unidades de negocio registradas
          </h2>
          <p className="mt-1 text-sm text-[#4D4D51]">
            Administre las unidades asociadas a cada cliente y su ubicación.
          </p>
        </div>
        <button
          type="button"
          data-testid="button-create-unidad"
          onClick={openCreateDialog}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Crear unidad
        </button>
      </div>

      {statusMessage && (
        <p className="text-sm font-medium text-[#000077]" role="status">
          {statusMessage}
        </p>
      )}
      {unidadesQuery.isLoading && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          Cargando unidades de negocio...
        </p>
      )}
      {unidadesQuery.isError && (
        <div className="rounded-xl border border-[#FC7000]/30 bg-white p-4">
          <p className="text-sm text-[#FC7000]" role="alert">
            No se pudieron cargar las unidades de negocio:{' '}
            {unidadesQuery.error.message}
          </p>
          <button
            type="button"
            onClick={() => void unidadesQuery.refetch()}
            className="mt-3 text-sm font-semibold text-[#000077] underline"
          >
            Reintentar
          </button>
        </div>
      )}
      {unidadesQuery.isSuccess && unidades.length === 0 && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          No hay unidades de negocio registradas.
        </p>
      )}
      {unidadesQuery.isSuccess && unidades.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID Cliente
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Unidad
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID Departamento
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID Provincia
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID Distrito
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000077]/10">
              {unidades.map((item) => {
                const clienteNombre = clienteById.get(item.idCliente);
                const depNombre = departamentoById.get(item.idDepartamento);
                const provNombre = provinciaById.get(item.idProvincia);
                const distNombre = distritoById.get(item.idDistrito);

                return (
                  <tr key={item.id} className="text-[#4D4D51]">
                    <td className="px-4 py-3 font-mono text-[#000077]">
                      {item.id}
                    </td>
                    <td
                      className="px-4 py-3"
                      title={clienteNombre ?? undefined}
                    >
                      <span className="font-mono text-[#000077]">
                        {item.idCliente}
                      </span>
                      {clienteNombre && (
                        <span className="ml-1.5 text-xs text-[#4D4D51]/80">
                          ({clienteNombre})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#000077]">
                      {item.unidad}
                    </td>
                    <td className="px-4 py-3" title={depNombre ?? undefined}>
                      <span className="font-mono text-[#000077]">
                        {item.idDepartamento}
                      </span>
                      {depNombre && (
                        <span className="ml-1.5 text-xs text-[#4D4D51]/80">
                          ({depNombre})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3" title={provNombre ?? undefined}>
                      <span className="font-mono text-[#000077]">
                        {item.idProvincia}
                      </span>
                      {provNombre && (
                        <span className="ml-1.5 text-xs text-[#4D4D51]/80">
                          ({provNombre})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3" title={distNombre ?? undefined}>
                      <span className="font-mono text-[#000077]">
                        {item.idDistrito}
                      </span>
                      {distNombre && (
                        <span className="ml-1.5 text-xs text-[#4D4D51]/80">
                          ({distNombre})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title="Editar"
                          aria-label={`Editar ${item.unidad}`}
                          data-testid={`button-edit-unidad-${item.id}`}
                          onClick={() => openEditDialog(item)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#000077]/15 bg-white text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF] hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          title="Eliminar"
                          aria-label={`Eliminar ${item.unidad}`}
                          data-testid={`button-delete-unidad-${item.id}`}
                          onClick={() => {
                            setDialogError('');
                            setDialog({ type: 'delete', unidad: item });
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#000077]/15 bg-white text-[#4D4D51] transition-colors hover:border-[#FC7000] hover:bg-[#FC7000] hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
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
            aria-labelledby="unidad-form-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="unidad-form-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              {dialog.type === 'edit'
                ? 'Editar unidad de negocio'
                : 'Crear unidad de negocio'}
            </h2>
            <form onSubmit={saveUnidad} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="unidad-cliente"
                  className="block text-sm font-semibold text-[#000077]"
                >
                  ID Cliente
                </label>
                <div className="relative">
                  <select
                    id="unidad-cliente"
                    data-testid="select-unidad-cliente"
                    required
                    value={idCliente}
                    onChange={(event) => setIdCliente(event.target.value)}
                    className="h-11 w-full appearance-none rounded-lg border border-[#4D4D51]/25 bg-white pl-3.5 pr-9 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                  >
                    <option value="">Seleccionar cliente...</option>
                    {clientes.map((cliente) => (
                      <option key={cliente.id} value={cliente.id}>
                        {cliente.id} — {cliente.razonSocial}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4D4D51]/70"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="unidad-nombre"
                  className="block text-sm font-semibold text-[#000077]"
                >
                  Unidad
                </label>
                <input
                  id="unidad-nombre"
                  data-testid="input-unidad-nombre"
                  type="text"
                  required
                  maxLength={200}
                  value={unidadNombre}
                  onChange={(event) => setUnidadNombre(event.target.value)}
                  className="h-11 w-full rounded-lg border border-[#4D4D51]/25 px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="unidad-departamento"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    Departamento
                  </label>
                  <div className="relative">
                    <select
                      id="unidad-departamento"
                      data-testid="select-unidad-departamento"
                      required
                      value={idDepartamento}
                      onChange={(event) => {
                        setIdDepartamento(event.target.value);
                        setIdProvincia('');
                        setIdDistrito('');
                      }}
                      className="h-11 w-full appearance-none rounded-lg border border-[#4D4D51]/25 bg-white pl-3 pr-8 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                    >
                      <option value="">Seleccionar...</option>
                      {departamentos.map((dep) => (
                        <option key={dep.id} value={dep.id}>
                          {dep.id} — {dep.nombre}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4D4D51]/70"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="unidad-provincia"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    Provincia
                  </label>
                  <div className="relative">
                    <select
                      id="unidad-provincia"
                      data-testid="select-unidad-provincia"
                      required
                      disabled={!selectedDepId}
                      value={idProvincia}
                      onChange={(event) => {
                        setIdProvincia(event.target.value);
                        setIdDistrito('');
                      }}
                      className="h-11 w-full appearance-none rounded-lg border border-[#4D4D51]/25 bg-white pl-3 pr-8 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20 disabled:cursor-not-allowed disabled:bg-[#000077]/[0.03] disabled:text-[#4D4D51]/50"
                    >
                      <option value="">Seleccionar...</option>
                      {provinciasFiltradas.map((prov) => (
                        <option key={prov.id} value={prov.id}>
                          {prov.id} — {prov.nombre}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4D4D51]/70"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="unidad-distrito"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    Distrito
                  </label>
                  <div className="relative">
                    <select
                      id="unidad-distrito"
                      data-testid="select-unidad-distrito"
                      required
                      disabled={!selectedProvId}
                      value={idDistrito}
                      onChange={(event) => setIdDistrito(event.target.value)}
                      className="h-11 w-full appearance-none rounded-lg border border-[#4D4D51]/25 bg-white pl-3 pr-8 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20 disabled:cursor-not-allowed disabled:bg-[#000077]/[0.03] disabled:text-[#4D4D51]/50"
                    >
                      <option value="">Seleccionar...</option>
                      {distritosFiltrados.map((dist) => (
                        <option key={dist.id} value={dist.id}>
                          {dist.id} — {dist.nombre}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4D4D51]/70"
                      aria-hidden="true"
                    />
                  </div>
                </div>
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
            aria-labelledby="unidad-delete-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="unidad-delete-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Eliminar unidad de negocio
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#4D4D51]">
              ¿Desea eliminar{' '}
              <span className="font-semibold text-[#000077]">
                {dialog.unidad.unidad}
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
                data-testid="button-confirm-delete-unidad"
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
