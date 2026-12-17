import { useMemo, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  getListEstablecimientosQueryKey,
  useDeleteEstablecimiento,
  useCreateEstablecimiento,
  useListEstablecimientos,
  useListUbigeoCatalogos,
  useUpdateEstablecimiento,
  type Establecimiento,
} from '@workspace/api-client-react';

export default function EstablecimientosAdmin() {
  const queryClient = useQueryClient();
  const establecimientosQuery = useListEstablecimientos();
  const ubigeoQuery = useListUbigeoCatalogos();
  const createEstablecimiento = useCreateEstablecimiento();
  const updateEstablecimiento = useUpdateEstablecimiento();
  const deleteEstablecimiento = useDeleteEstablecimiento();
  const establecimientos = establecimientosQuery.data ?? [];
  const departamentos = ubigeoQuery.data?.departamentos ?? [];
  const provincias = ubigeoQuery.data?.provincias ?? [];
  const distritos = ubigeoQuery.data?.distritos ?? [];
  const [dialogMode, setDialogMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingItem, setDeletingItem] = useState<Establecimiento | null>(null);
  const [nombre, setNombre] = useState('');
  const [idDepartamento, setIdDepartamento] = useState('');
  const [idProvincia, setIdProvincia] = useState('');
  const [idDistrito, setIdDistrito] = useState('');
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const selectedDepartamentoId = Number(idDepartamento) || 0;
  const selectedProvinciaId = Number(idProvincia) || 0;
  const filteredProvincias = useMemo(
    () =>
      selectedDepartamentoId
        ? provincias.filter((item) => item.departamentoId === selectedDepartamentoId)
        : [],
    [provincias, selectedDepartamentoId],
  );
  const filteredDistritos = useMemo(
    () =>
      selectedProvinciaId
        ? distritos.filter((item) => item.provinciaId === selectedProvinciaId)
        : [],
    [distritos, selectedProvinciaId],
  );

  function openCreateForm() {
    setEditingId(null);
    setNombre('');
    setIdDepartamento('');
    setIdProvincia('');
    setIdDistrito('');
    setFormError('');
    setStatusMessage('');
    setDialogMode('create');
  }

  function openEditForm(item: Establecimiento) {
    setEditingId(item.id);
    setNombre(item.establecimiento);
    setIdDepartamento(String(item.idDepartamento));
    setIdProvincia(String(item.idProvincia));
    setIdDistrito(String(item.idDistrito));
    setFormError('');
    setStatusMessage('');
    setDialogMode('edit');
  }

  function closeForm() {
    if (createEstablecimiento.isPending || updateEstablecimiento.isPending) {
      return;
    }
    setDialogMode(null);
    setFormError('');
  }

  async function saveEstablecimiento(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = nombre.trim();
    const departmentId = Number(idDepartamento);
    const provinceId = Number(idProvincia);
    const districtId = Number(idDistrito);
    if (!name || !departmentId || !provinceId || !districtId) {
      setFormError('Complete el nombre y seleccione departamento, provincia y distrito.');
      return;
    }

    setFormError('');
    try {
      const data = {
          establecimiento: name,
          idDepartamento: departmentId,
          idProvincia: provinceId,
          idDistrito: districtId,
      };
      if (dialogMode === 'edit' && editingId !== null) {
        await updateEstablecimiento.mutateAsync({
          id: editingId,
          data,
        });
      } else {
        await createEstablecimiento.mutateAsync({ data });
      }
      await queryClient.invalidateQueries({
        queryKey: getListEstablecimientosQueryKey(),
      });
      setDialogMode(null);
      setEditingId(null);
      setStatusMessage(
        dialogMode === 'edit'
          ? 'Establecimiento actualizado.'
          : 'Establecimiento creado.',
      );
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'No se pudo crear el establecimiento.',
      );
    }
  }

  async function confirmDelete() {
    if (!deletingItem) return;
    setFormError('');
    try {
      await deleteEstablecimiento.mutateAsync({ id: deletingItem.id });
      await queryClient.invalidateQueries({
        queryKey: getListEstablecimientosQueryKey(),
      });
      setDeletingItem(null);
      setStatusMessage('Establecimiento eliminado.');
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'No se pudo eliminar el establecimiento.',
      );
    }
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Establecimientos de salud registrados
          </h2>
        </div>
        <button
          type="button"
          data-testid="button-create-establecimiento"
          onClick={openCreateForm}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Crear establecimiento
        </button>
      </div>

      {statusMessage && (
        <p className="text-sm font-medium text-[#000077]" role="status">
          {statusMessage}
        </p>
      )}
      {ubigeoQuery.isError && (
        <p className="text-sm text-[#FC7000]" role="alert">
          No se pudo cargar el catálogo de ubicación:{' '}
          {ubigeoQuery.error.message}
        </p>
      )}
      {establecimientosQuery.isLoading && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          Cargando establecimientos de salud...
        </p>
      )}
      {establecimientosQuery.isError && (
        <div className="rounded-xl border border-[#FC7000]/30 bg-white p-4">
          <p className="text-sm text-[#FC7000]" role="alert">
            No se pudieron cargar los establecimientos de salud:{' '}
            {establecimientosQuery.error.message}
          </p>
          <button
            type="button"
            onClick={() => void establecimientosQuery.refetch()}
            className="mt-3 text-sm font-semibold text-[#000077] underline"
          >
            Reintentar
          </button>
        </div>
      )}
      {establecimientosQuery.isSuccess && establecimientos.length === 0 && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          No hay establecimientos de salud registrados.
        </p>
      )}
      {establecimientosQuery.isSuccess && establecimientos.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Establecimiento
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Departamento
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Provincia
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Distrito
                </th>
                <th scope="col" className="px-4 py-3 text-center font-semibold">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000077]/10">
              {establecimientos.map((item) => (
                <tr key={item.id} className="text-[#4D4D51]">
                  <td className="px-4 py-3 font-mono text-[#000077]">
                    {item.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#000077]">
                    {item.establecimiento}
                  </td>
                  <td className="px-4 py-3">{item.departamento}</td>
                  <td className="px-4 py-3">{item.provincia}</td>
                  <td className="px-4 py-3">{item.distrito}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        title="Editar"
                        aria-label={`Editar ${item.establecimiento}`}
                        data-testid={`button-edit-establecimiento-${item.id}`}
                        onClick={() => openEditForm(item)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#000077]/15 bg-white text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title="Eliminar"
                        aria-label={`Eliminar ${item.establecimiento}`}
                        data-testid={`button-delete-establecimiento-${item.id}`}
                        onClick={() => {
                          setFormError('');
                          setDeletingItem(item);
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

      {dialogMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000077]/35 p-4"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !createEstablecimiento.isPending &&
              !updateEstablecimiento.isPending
            ) {
              closeForm();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="establecimiento-create-title"
            className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="establecimiento-create-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              {dialogMode === 'edit'
                ? 'Editar establecimiento'
                : 'Crear establecimiento'}
            </h2>
            <form
              onSubmit={(event) => void saveEstablecimiento(event)}
              className="mt-5 space-y-4"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="establecimiento-nombre"
                  className="block text-sm font-semibold text-[#000077]"
                >
                  Establecimiento
                </label>
                <input
                  id="establecimiento-nombre"
                  data-testid="input-establecimiento-nombre"
                  type="text"
                  required
                  maxLength={200}
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  className="h-11 w-full rounded-lg border border-[#4D4D51]/25 px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="establecimiento-departamento"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    Departamento
                  </label>
                  <div className="relative">
                    <select
                      id="establecimiento-departamento"
                      data-testid="select-establecimiento-departamento"
                      required
                      value={idDepartamento}
                      disabled={ubigeoQuery.isLoading || ubigeoQuery.isError}
                      onChange={(event) => {
                        setIdDepartamento(event.target.value);
                        setIdProvincia('');
                        setIdDistrito('');
                      }}
                      className="h-11 w-full appearance-none rounded-lg border border-[#4D4D51]/25 bg-white pl-3 pr-8 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20 disabled:opacity-50"
                    >
                      <option value="">Seleccionar...</option>
                      {departamentos.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.nombre}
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
                    htmlFor="establecimiento-provincia"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    Provincia
                  </label>
                  <div className="relative">
                    <select
                      id="establecimiento-provincia"
                      data-testid="select-establecimiento-provincia"
                      required
                      value={idProvincia}
                      disabled={!selectedDepartamentoId}
                      onChange={(event) => {
                        setIdProvincia(event.target.value);
                        setIdDistrito('');
                      }}
                      className="h-11 w-full appearance-none rounded-lg border border-[#4D4D51]/25 bg-white pl-3 pr-8 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20 disabled:opacity-50"
                    >
                      <option value="">Seleccionar...</option>
                      {filteredProvincias.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.nombre}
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
                    htmlFor="establecimiento-distrito"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    Distrito
                  </label>
                  <div className="relative">
                    <select
                      id="establecimiento-distrito"
                      data-testid="select-establecimiento-distrito"
                      required
                      value={idDistrito}
                      disabled={!selectedProvinciaId}
                      onChange={(event) => setIdDistrito(event.target.value)}
                      className="h-11 w-full appearance-none rounded-lg border border-[#4D4D51]/25 bg-white pl-3 pr-8 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20 disabled:opacity-50"
                    >
                      <option value="">Seleccionar...</option>
                      {filteredDistritos.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.nombre}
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

              {formError && (
                <p className="text-sm text-[#FC7000]" role="alert">
                  {formError}
                </p>
              )}
              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={
                    createEstablecimiento.isPending ||
                    updateEstablecimiento.isPending
                  }
                  className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  data-testid="button-save-establecimiento"
                  disabled={
                    createEstablecimiento.isPending ||
                    updateEstablecimiento.isPending
                  }
                  className="h-10 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-wait disabled:opacity-60"
                >
                  {createEstablecimiento.isPending ||
                  updateEstablecimiento.isPending
                    ? 'Guardando...'
                    : dialogMode === 'edit'
                      ? 'Guardar cambios'
                      : 'Guardar establecimiento'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000077]/35 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="establecimiento-delete-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="establecimiento-delete-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Eliminar establecimiento
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#4D4D51]">
              ¿Desea eliminar{' '}
              <span className="font-semibold text-[#000077]">
                {deletingItem.establecimiento}
              </span>
              ? Esta acción no se puede deshacer.
            </p>
            {formError && (
              <p className="mt-3 text-sm text-[#FC7000]" role="alert">
                {formError}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeletingItem(null);
                  setFormError('');
                }}
                disabled={deleteEstablecimiento.isPending}
                className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                data-testid="button-confirm-delete-establecimiento"
                onClick={() => void confirmDelete()}
                disabled={deleteEstablecimiento.isPending}
                className="h-10 rounded-lg bg-[#FC7000] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#d95e00] disabled:cursor-wait disabled:opacity-60"
              >
                {deleteEstablecimiento.isPending
                  ? 'Eliminando...'
                  : 'Eliminar'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
