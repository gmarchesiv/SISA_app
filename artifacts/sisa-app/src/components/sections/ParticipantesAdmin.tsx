import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';
import { z } from 'zod/v4';
import {
  getListParticipantesQueryKey,
  useCreateParticipante,
  useDeleteParticipante,
  useListApoderados,
  useListParticipantes,
  useListUbigeoCatalogos,
  useListUnidades,
  useUpdateParticipante,
  type Participante,
} from '@workspace/api-client-react';
import { Form } from '@/components/ui/form';

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; participante: Participante }
  | { type: 'delete'; participante: Participante }
  | null;

const participanteFormSchema = z.object({
  nDocumento: z
    .string()
    .min(1, 'Ingrese el número de documento.')
    .max(32, 'El número de documento no puede superar 32 caracteres.')
    .refine((value) => value.trim().length > 0, 'Ingrese el número de documento.'),
  fechaNacimiento: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Seleccione la fecha de nacimiento.'),
  idApoderado: z.string(),
  apellidos: z
    .string()
    .min(1, 'Ingrese los apellidos.')
    .max(120, 'Los apellidos no pueden superar 120 caracteres.')
    .refine((value) => value.trim().length > 0, 'Ingrese los apellidos.'),
  nombres: z
    .string()
    .min(1, 'Ingrese los nombres.')
    .max(120, 'Los nombres no pueden superar 120 caracteres.')
    .refine((value) => value.trim().length > 0, 'Ingrese los nombres.'),
  sexo: z.string().min(1, 'Seleccione el sexo.'),
  gestante: z.enum(['Sí', 'No']),
  telefono: z
    .string()
    .max(20, 'El teléfono no puede superar 20 caracteres.')
    .refine(
      (value) => value.trim() === '' || /^[0-9+() -]+$/.test(value.trim()),
      'Use solo números, espacios, paréntesis, + o guiones.',
    ),
  correo: z
    .string()
    .max(254, 'El correo no puede superar 254 caracteres.')
    .refine(
      (value) => value.trim() === '' || z.string().email().safeParse(value.trim()).success,
      'Ingrese un correo válido o deje el campo vacío.',
    ),
  direccion: z
    .string()
    .max(240, 'La dirección no puede superar 240 caracteres.'),
  idUnidad: z.string().min(1, 'Seleccione una unidad.'),
});

type ParticipanteFormValues = z.infer<typeof participanteFormSchema>;

const EMPTY_FORM: ParticipanteFormValues = {
  nDocumento: '',
  fechaNacimiento: '',
  idApoderado: '',
  apellidos: '',
  nombres: '',
  sexo: '',
  gestante: 'No',
  telefono: '',
  correo: '',
  direccion: '',
  idUnidad: '',
};

const fieldClassName =
  'mt-1 h-10 w-full rounded-lg border border-[#000077]/20 bg-white px-3 text-sm text-[#000077] outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/15 disabled:bg-slate-50';
const selectClassName = `${fieldClassName} appearance-none pr-9`;

function getErrorMessage(error: unknown, fallback: string): string {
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

function FieldError({ children }: { children?: string }) {
  return children ? (
    <p className="text-xs text-[#FC7000]" role="alert">
      {children}
    </p>
  ) : null;
}

function SelectChevron() {
  return (
    <ChevronDown
      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4D4D51]/70"
      aria-hidden="true"
    />
  );
}

export default function ParticipantesAdmin() {
  const queryClient = useQueryClient();
  const participantesQuery = useListParticipantes();
  const apoderadosQuery = useListApoderados();
  const unidadesQuery = useListUnidades();
  const ubigeoQuery = useListUbigeoCatalogos();
  const createParticipante = useCreateParticipante();
  const updateParticipante = useUpdateParticipante();
  const deleteParticipante = useDeleteParticipante();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [dialogError, setDialogError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const form = useForm<ParticipanteFormValues>({
    resolver: zodResolver(participanteFormSchema),
    defaultValues: EMPTY_FORM,
  });

  const participantes = participantesQuery.data ?? [];
  const apoderados = apoderadosQuery.data ?? [];
  const unidades = unidadesQuery.data ?? [];
  const departamentos = ubigeoQuery.data?.departamentos ?? [];
  const provincias = ubigeoQuery.data?.provincias ?? [];
  const distritos = ubigeoQuery.data?.distritos ?? [];
  const saving = createParticipante.isPending || updateParticipante.isPending;
  const deleting = deleteParticipante.isPending;
  const selectedUnidadId = Number(form.watch('idUnidad')) || 0;
  const selectedUnidad = unidades.find((item) => item.id === selectedUnidadId);

  const apoderadoById = useMemo(
    () =>
      new Map(
        apoderados.map((item) => [
          item.id,
          `${item.apellidos}, ${item.nombres}`,
        ]),
      ),
    [apoderados],
  );
  const departamentoById = useMemo(
    () => new Map(departamentos.map((item) => [item.id, item.nombre])),
    [departamentos],
  );
  const provinciaById = useMemo(
    () => new Map(provincias.map((item) => [item.id, item.nombre])),
    [provincias],
  );
  const distritoById = useMemo(
    () => new Map(distritos.map((item) => [item.id, item.nombre])),
    [distritos],
  );
  const unidadById = useMemo(
    () => new Map(unidades.map((item) => [item.id, item.unidad])),
    [unidades],
  );

  function openCreateDialog() {
    form.reset(EMPTY_FORM);
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'create' });
  }

  function openEditDialog(participante: Participante) {
    form.reset({
      nDocumento: participante.nDocumento,
      fechaNacimiento: participante.fechaNacimiento,
      idApoderado:
        participante.idApoderado === null
          ? ''
          : String(participante.idApoderado),
      apellidos: participante.apellidos,
      nombres: participante.nombres,
      sexo: participante.sexo,
      gestante: participante.gestante,
      telefono: participante.telefono ?? '',
      correo: participante.correo ?? '',
      direccion: participante.direccion ?? '',
      idUnidad:
        participante.idUnidad === null ? '' : String(participante.idUnidad),
    });
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'edit', participante });
  }

  function closeDialog() {
    setDialog(null);
    setDialogError('');
  }

  async function saveParticipante(values: ParticipanteFormValues) {
    if (!dialog || (dialog.type !== 'create' && dialog.type !== 'edit')) return;

    const selectedUnit = unidades.find(
      (item) => item.id === Number(values.idUnidad),
    );
    if (!selectedUnit) {
      setDialogError('Seleccione una unidad válida.');
      return;
    }

    const data = {
      nDocumento: values.nDocumento.trim(),
      fechaNacimiento: values.fechaNacimiento,
      idApoderado: Number(values.idApoderado) || null,
      apellidos: values.apellidos.trim(),
      nombres: values.nombres.trim(),
      sexo: values.sexo as Participante['sexo'],
      gestante: values.gestante,
      telefono: values.telefono.trim() || null,
      correo: values.correo.trim() || null,
      direccion: values.direccion.trim() || null,
      idDepartamento: selectedUnit.idDepartamento,
      idProvincia: selectedUnit.idProvincia,
      idDistrito: selectedUnit.idDistrito,
      idUnidad: selectedUnit.id,
    };

    setDialogError('');
    try {
      if (dialog.type === 'edit') {
        await updateParticipante.mutateAsync({
          id: dialog.participante.id,
          data,
        });
        setStatusMessage('Participante actualizado.');
      } else {
        await createParticipante.mutateAsync({ data });
        setStatusMessage('Participante añadido.');
      }
      await queryClient.invalidateQueries({
        queryKey: getListParticipantesQueryKey(),
      });
      closeDialog();
    } catch (error) {
      setDialogError(
        getErrorMessage(error, 'No se pudo guardar el participante.'),
      );
    }
  }

  async function confirmDelete() {
    if (dialog?.type !== 'delete') return;

    setDialogError('');
    try {
      await deleteParticipante.mutateAsync({
        id: dialog.participante.id,
      });
      await queryClient.invalidateQueries({
        queryKey: getListParticipantesQueryKey(),
      });
      setStatusMessage('Participante eliminado.');
      closeDialog();
    } catch (error) {
      setDialogError(
        getErrorMessage(error, 'No se pudo eliminar el participante.'),
      );
    }
  }

  const isLoading =
    participantesQuery.isLoading ||
    apoderadosQuery.isLoading ||
    unidadesQuery.isLoading ||
    ubigeoQuery.isLoading;

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Participantes registrados
          </h2>
          <p className="mt-1 text-sm text-[#4D4D51]">
            Administre los datos de las personas participantes.
          </p>
        </div>
        <button
          type="button"
          data-testid="button-add-participante"
          onClick={openCreateDialog}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Añadir participante
        </button>
      </div>

      {statusMessage && (
        <p
          className="text-sm font-medium text-[#000077]"
          data-testid="status-participantes"
          role="status"
        >
          {statusMessage}
        </p>
      )}

      {participantesQuery.isError && (
        <div className="rounded-xl border border-[#FC7000]/30 bg-white p-4">
          <p className="text-sm text-[#FC7000]" role="alert">
            No se pudieron cargar los participantes:{' '}
            {participantesQuery.error.message}
          </p>
          <button
            type="button"
            data-testid="button-retry-participantes"
            onClick={() => void participantesQuery.refetch()}
            className="mt-3 text-sm font-semibold text-[#000077] underline"
          >
            Reintentar
          </button>
        </div>
      )}

      {(apoderadosQuery.isError ||
        unidadesQuery.isError ||
        ubigeoQuery.isError) && (
        <p className="rounded-xl border border-[#FC7000]/30 bg-white p-4 text-sm text-[#FC7000]" role="alert">
          No se pudieron cargar todos los catálogos para mostrar las referencias.
        </p>
      )}

      {isLoading && (
        <p
          className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]"
          data-testid="loading-participantes"
        >
          Cargando participantes...
        </p>
      )}

      {participantesQuery.isSuccess && participantes.length === 0 && (
        <p
          className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]"
          data-testid="empty-participantes"
        >
          No hay participantes registrados.
        </p>
      )}

      {participantesQuery.isSuccess && participantes.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[2200px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                {[
                  'ID',
                  'Nª Documento',
                  'Fecha nacimiento',
                  'Apoderado',
                  'Apellidos',
                  'Nombres',
                  'Sexo',
                  'Gestante',
                  'Teléfono',
                  'Correo',
                  'Dirección',
                  'Departamento',
                  'Provincia',
                  'Distrito',
                  'Unidad',
                  'Acciones',
                ].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className={`whitespace-nowrap px-4 py-3 font-semibold ${heading === 'Acciones' ? 'text-center' : ''}`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000077]/10">
              {participantes.map((participante) => (
                <tr
                  key={participante.id}
                  data-testid={`row-participante-${participante.id}`}
                  className="text-[#4D4D51]"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[#000077]">
                    {participante.id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {participante.nDocumento}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {participante.fechaNacimiento}
                  </td>
                  <td className="px-4 py-3">
                    {participante.idApoderado === null
                      ? '—'
                      : apoderadoById.get(participante.idApoderado) ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {participante.apellidos}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-[#000077]">
                    {participante.nombres}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {participante.sexo}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {participante.gestante}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {participante.telefono ?? '—'}
                  </td>
                  <td className="px-4 py-3">{participante.correo ?? '—'}</td>
                  <td className="px-4 py-3">{participante.direccion ?? '—'}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {departamentoById.get(participante.idDepartamento ?? -1) ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {provinciaById.get(participante.idProvincia ?? -1) ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {distritoById.get(participante.idDistrito ?? -1) ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {unidadById.get(participante.idUnidad ?? -1) ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        title="Editar"
                        aria-label={`Editar participante ${participante.nombres} ${participante.apellidos}`}
                        data-testid={`button-edit-participante-${participante.id}`}
                        onClick={() => openEditDialog(participante)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#000077]/15 bg-white text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title="Eliminar"
                        aria-label={`Eliminar participante ${participante.nombres} ${participante.apellidos}`}
                        data-testid={`button-delete-participante-${participante.id}`}
                        onClick={() => {
                          setDialogError('');
                          setDialog({ type: 'delete', participante });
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
            aria-labelledby="participante-form-title"
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="participante-form-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              {dialog.type === 'edit'
                ? 'Editar participante'
                : 'Añadir participante'}
            </h2>
            <Form {...form}>
              <form
                className="mt-5 space-y-5"
                onSubmit={form.handleSubmit(saveParticipante)}
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block text-sm font-semibold text-[#000077]">
                    Nª Documento
                    <input
                      autoFocus
                      data-testid="input-participante-documento"
                      maxLength={32}
                      className={fieldClassName}
                      {...form.register('nDocumento')}
                    />
                    <FieldError>
                      {form.formState.errors.nDocumento?.message}
                    </FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Fecha nacimiento
                    <input
                      type="date"
                      max={new Date().toISOString().slice(0, 10)}
                      data-testid="input-participante-fecha-nacimiento"
                      className={fieldClassName}
                      {...form.register('fechaNacimiento')}
                    />
                    <FieldError>
                      {form.formState.errors.fechaNacimiento?.message}
                    </FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Apoderado
                    <span className="relative block">
                      <select
                        data-testid="select-participante-apoderado"
                        className={selectClassName}
                        {...form.register('idApoderado')}
                      >
                        <option value="">Sin apoderado</option>
                        {apoderados.map((apoderado) => (
                          <option key={apoderado.id} value={apoderado.id}>
                            {apoderado.apellidos}, {apoderado.nombres}
                          </option>
                        ))}
                      </select>
                      <SelectChevron />
                    </span>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Apellidos
                    <input
                      data-testid="input-participante-apellidos"
                      maxLength={120}
                      className={fieldClassName}
                      {...form.register('apellidos')}
                    />
                    <FieldError>
                      {form.formState.errors.apellidos?.message}
                    </FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Nombres
                    <input
                      data-testid="input-participante-nombres"
                      maxLength={120}
                      className={fieldClassName}
                      {...form.register('nombres')}
                    />
                    <FieldError>
                      {form.formState.errors.nombres?.message}
                    </FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Sexo
                    <span className="relative block">
                      <select
                        data-testid="select-participante-sexo"
                        className={selectClassName}
                        {...form.register('sexo')}
                      >
                        <option value="">Seleccionar...</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                      </select>
                      <SelectChevron />
                    </span>
                    <FieldError>{form.formState.errors.sexo?.message}</FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Gestante
                    <span className="relative block">
                      <select
                        data-testid="select-participante-gestante"
                        className={selectClassName}
                        {...form.register('gestante')}
                      >
                        <option value="No">No</option>
                        <option value="Sí">Sí</option>
                      </select>
                      <SelectChevron />
                    </span>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Teléfono
                    <input
                      type="tel"
                      data-testid="input-participante-telefono"
                      maxLength={20}
                      className={fieldClassName}
                      {...form.register('telefono')}
                    />
                    <FieldError>
                      {form.formState.errors.telefono?.message}
                    </FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Correo
                    <input
                      type="email"
                      data-testid="input-participante-correo"
                      maxLength={254}
                      className={fieldClassName}
                      {...form.register('correo')}
                    />
                    <FieldError>{form.formState.errors.correo?.message}</FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077] sm:col-span-2 lg:col-span-3">
                    Dirección
                    <input
                      data-testid="input-participante-direccion"
                      maxLength={240}
                      className={fieldClassName}
                      {...form.register('direccion')}
                    />
                    <FieldError>
                      {form.formState.errors.direccion?.message}
                    </FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077] sm:col-span-2 lg:col-span-1">
                    Unidad
                    <span className="relative block">
                      <select
                        data-testid="select-participante-unidad"
                        className={selectClassName}
                        {...form.register('idUnidad')}
                      >
                        <option value="">Seleccionar unidad...</option>
                        {unidades.map((unidad) => (
                          <option key={unidad.id} value={unidad.id}>
                            {unidad.unidad}
                          </option>
                        ))}
                      </select>
                      <SelectChevron />
                    </span>
                    <FieldError>
                      {form.formState.errors.idUnidad?.message}
                    </FieldError>
                  </label>
                  <div className="sm:col-span-2 lg:col-span-2">
                    <p className="text-sm font-semibold text-[#000077]">
                      Ubicación de la unidad
                    </p>
                    <div className="mt-1 grid gap-2 sm:grid-cols-3">
                      <div
                        className="rounded-lg border border-[#000077]/10 bg-[#000077]/[0.03] px-3 py-2 text-sm text-[#4D4D51]"
                        data-testid="text-participante-departamento"
                      >
                        {selectedUnidad
                          ? departamentoById.get(selectedUnidad.idDepartamento) ??
                            'Departamento'
                          : 'Departamento'}
                      </div>
                      <div
                        className="rounded-lg border border-[#000077]/10 bg-[#000077]/[0.03] px-3 py-2 text-sm text-[#4D4D51]"
                        data-testid="text-participante-provincia"
                      >
                        {selectedUnidad
                          ? provinciaById.get(selectedUnidad.idProvincia) ??
                            'Provincia'
                          : 'Provincia'}
                      </div>
                      <div
                        className="rounded-lg border border-[#000077]/10 bg-[#000077]/[0.03] px-3 py-2 text-sm text-[#4D4D51]"
                        data-testid="text-participante-distrito"
                      >
                        {selectedUnidad
                          ? distritoById.get(selectedUnidad.idDistrito) ??
                            'Distrito'
                          : 'Distrito'}
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-[#4D4D51]">
                      Departamento, provincia y distrito se asignan desde la unidad seleccionada.
                    </p>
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
                    data-testid="button-cancel-participante"
                    onClick={closeDialog}
                    disabled={saving}
                    className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    data-testid="button-save-participante"
                    disabled={saving || isLoading}
                    className="h-10 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-wait disabled:opacity-60"
                  >
                    {saving ? 'Guardando...' : 'Guardar'}
                  </button>
                </div>
              </form>
            </Form>
          </section>
        </div>
      )}

      {dialog?.type === 'delete' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#000077]/35 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="participante-delete-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="participante-delete-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Eliminar participante
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#4D4D51]">
              ¿Desea eliminar a{' '}
              <span className="font-semibold text-[#000077]">
                {dialog.participante.nombres} {dialog.participante.apellidos}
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
                data-testid="button-cancel-delete-participante"
                onClick={closeDialog}
                disabled={deleting}
                className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                data-testid="button-confirm-delete-participante"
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
