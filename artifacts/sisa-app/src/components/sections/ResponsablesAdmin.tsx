import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { z } from 'zod/v4';
import {
  getListResponsablesQueryKey,
  useCreateResponsable,
  useDeleteResponsable,
  useListClientes,
  useListResponsables,
  useListRoles,
  useUpdateResponsable,
  type Responsable,
} from '@workspace/api-client-react';
import {
  Form,
} from '@/components/ui/form';

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; responsable: Responsable }
  | { type: 'delete'; responsable: Responsable }
  | null;

const responsableFormSchema = z.object({
  nombre: z
    .string()
    .min(1, 'Ingrese el nombre.')
    .max(120, 'El nombre no puede superar 120 caracteres.')
    .refine((value) => value.trim().length > 0, 'Ingrese el nombre.'),
  apellido: z
    .string()
    .min(1, 'Ingrese el apellido.')
    .max(120, 'El apellido no puede superar 120 caracteres.')
    .refine((value) => value.trim().length > 0, 'Ingrese el apellido.'),
  cargo: z
    .string()
    .min(1, 'Ingrese el cargo.')
    .max(160, 'El cargo no puede superar 160 caracteres.')
    .refine((value) => value.trim().length > 0, 'Ingrese el cargo.'),
  correo: z
    .string()
    .max(254, 'El correo es demasiado largo.')
    .refine(
      (value) => value.trim() === '' || z.string().email().safeParse(value.trim()).success,
      'Ingrese un correo válido o deje el campo vacío.',
    ),
  idCliente: z.number().int().min(0, 'Seleccione un cliente válido.'),
  idRol: z.number().int().min(1, 'Seleccione un rol.'),
});

type ResponsableFormValues = z.infer<typeof responsableFormSchema>;

const EMPTY_FORM: ResponsableFormValues = {
  nombre: '',
  apellido: '',
  cargo: '',
  correo: '',
  idCliente: 0,
  idRol: 0,
};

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

const fieldClassName =
  'mt-1 h-10 w-full rounded-lg border border-[#000077]/20 bg-white px-3 text-sm text-[#000077] outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/15 disabled:bg-slate-50';

export default function ResponsablesAdmin() {
  const queryClient = useQueryClient();
  const responsablesQuery = useListResponsables();
  const clientesQuery = useListClientes();
  const rolesQuery = useListRoles();
  const createResponsable = useCreateResponsable();
  const updateResponsable = useUpdateResponsable();
  const deleteResponsable = useDeleteResponsable();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [dialogError, setDialogError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const form = useForm<ResponsableFormValues>({
    resolver: zodResolver(responsableFormSchema),
    defaultValues: EMPTY_FORM,
  });

  const responsables = responsablesQuery.data ?? [];
  const clientes = clientesQuery.data ?? [];
  const roles = rolesQuery.data ?? [];
  const saving = createResponsable.isPending || updateResponsable.isPending;
  const deleting = deleteResponsable.isPending;
  const referenceDataLoading = clientesQuery.isLoading || rolesQuery.isLoading;

  function openCreateDialog() {
    form.reset(EMPTY_FORM);
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'create' });
  }

  function openEditDialog(responsable: Responsable) {
    form.reset({
      nombre: responsable.nombre,
      apellido: responsable.apellido,
      cargo: responsable.cargo,
      correo: responsable.correo ?? '',
      idCliente: responsable.idCliente,
      idRol: responsable.idRol,
    });
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'edit', responsable });
  }

  function closeDialog() {
    setDialog(null);
    setDialogError('');
  }

  async function saveResponsable(values: ResponsableFormValues) {
    if (!dialog || (dialog.type !== 'create' && dialog.type !== 'edit')) return;

    const data = {
      nombre: values.nombre.trim(),
      apellido: values.apellido.trim(),
      cargo: values.cargo.trim(),
      correo: values.correo.trim() || null,
      idCliente: values.idCliente,
      idRol: values.idRol,
    };

    setDialogError('');
    try {
      if (dialog.type === 'edit') {
        await updateResponsable.mutateAsync({
          id: dialog.responsable.id,
          data,
        });
        setStatusMessage('Responsable actualizado.');
      } else {
        await createResponsable.mutateAsync({ data });
        setStatusMessage('Responsable añadido.');
      }
      await queryClient.invalidateQueries({
        queryKey: getListResponsablesQueryKey(),
      });
      closeDialog();
    } catch (error) {
      setDialogError(
        getErrorMessage(error, 'No se pudo guardar el responsable.'),
      );
    }
  }

  async function confirmDelete() {
    if (dialog?.type !== 'delete') return;

    setDialogError('');
    try {
      await deleteResponsable.mutateAsync({ id: dialog.responsable.id });
      await queryClient.invalidateQueries({
        queryKey: getListResponsablesQueryKey(),
      });
      setStatusMessage('Responsable eliminado.');
      closeDialog();
    } catch (error) {
      setDialogError(
        getErrorMessage(error, 'No se pudo eliminar el responsable.'),
      );
    }
  }

  const clienteNames = new Map(clientes.map((cliente) => [cliente.id, cliente.razonSocial]));
  const roleNames = new Map(roles.map((role) => [role.id, role.rol]));

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Responsables registrados
          </h2>
          <p className="mt-1 text-sm text-[#4D4D51]">
            Administre los responsables y sus asignaciones.
          </p>
        </div>
        <button
          type="button"
          data-testid="button-add-responsable"
          onClick={openCreateDialog}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Añadir Responsable
        </button>
      </div>

      {statusMessage && (
        <p
          className="text-sm font-medium text-[#000077]"
          data-testid="status-responsables"
          role="status"
        >
          {statusMessage}
        </p>
      )}

      {responsablesQuery.isLoading && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          Cargando responsables...
        </p>
      )}
      {responsablesQuery.isError && (
        <div className="rounded-xl border border-[#FC7000]/30 bg-white p-4">
          <p className="text-sm text-[#FC7000]" role="alert">
            No se pudieron cargar los responsables:{' '}
            {responsablesQuery.error.message}
          </p>
          <button
            type="button"
            data-testid="button-retry-responsables"
            onClick={() => void responsablesQuery.refetch()}
            className="mt-3 text-sm font-semibold text-[#000077] underline"
          >
            Reintentar
          </button>
        </div>
      )}
      {responsablesQuery.isSuccess && responsables.length === 0 && (
        <p
          className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]"
          data-testid="empty-responsables"
        >
          No hay responsables registrados.
        </p>
      )}
      {responsablesQuery.isSuccess && responsables.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[1050px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                {['ID', 'Nombre', 'Apellido', 'Cargo', 'Correo', 'Cliente', 'ID rol', 'Acciones'].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className={`px-4 py-3 font-semibold ${heading === 'Acciones' ? 'text-center' : ''}`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000077]/10">
              {responsables.map((responsable) => (
                <tr
                  key={responsable.id}
                  className="text-[#4D4D51]"
                  data-testid={`row-responsable-${responsable.id}`}
                >
                  <td className="px-4 py-3 font-mono text-[#000077]">
                    {responsable.id}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#000077]">
                    {responsable.nombre}
                  </td>
                  <td className="px-4 py-3">{responsable.apellido}</td>
                  <td className="px-4 py-3">{responsable.cargo}</td>
                  <td className="px-4 py-3">{responsable.correo ?? '—'}</td>
                  <td className="px-4 py-3">
                    {clienteNames.get(responsable.idCliente) ??
                      (responsable.idCliente === 0 ? 'SISA' : 'Cliente')}
                  </td>
                  <td className="px-4 py-3">
                    {responsable.idRol} · {roleNames.get(responsable.idRol) ?? 'Rol'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        title="Editar"
                        aria-label={`Editar ${responsable.nombre} ${responsable.apellido}`}
                        data-testid={`button-edit-responsable-${responsable.id}`}
                        onClick={() => openEditDialog(responsable)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#000077]/15 bg-white text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title="Eliminar"
                        aria-label={`Eliminar ${responsable.nombre} ${responsable.apellido}`}
                        data-testid={`button-delete-responsable-${responsable.id}`}
                        onClick={() => {
                          setDialogError('');
                          setDialog({ type: 'delete', responsable });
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
            aria-labelledby="responsable-form-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="responsable-form-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              {dialog.type === 'edit'
                ? 'Editar Responsable'
                : 'Añadir Responsable'}
            </h2>
            <Form {...form}>
              <form
                className="mt-5 space-y-4"
                onSubmit={form.handleSubmit(saveResponsable)}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-[#000077]">
                    Nombre
                    <input
                      autoFocus
                      data-testid="input-responsable-nombre"
                      maxLength={120}
                      className={fieldClassName}
                      {...form.register('nombre')}
                    />
                    <FieldError>{form.formState.errors.nombre?.message}</FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Apellido
                    <input
                      data-testid="input-responsable-apellido"
                      maxLength={120}
                      className={fieldClassName}
                      {...form.register('apellido')}
                    />
                    <FieldError>{form.formState.errors.apellido?.message}</FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Cargo
                    <input
                      data-testid="input-responsable-cargo"
                      maxLength={160}
                      className={fieldClassName}
                      {...form.register('cargo')}
                    />
                    <FieldError>{form.formState.errors.cargo?.message}</FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Correo
                    <input
                      data-testid="input-responsable-correo"
                      type="email"
                      maxLength={254}
                      className={fieldClassName}
                      {...form.register('correo')}
                    />
                    <FieldError>{form.formState.errors.correo?.message}</FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Cliente
                    <select
                      data-testid="select-responsable-cliente"
                      disabled={referenceDataLoading}
                      className={fieldClassName}
                      {...form.register('idCliente', { valueAsNumber: true })}
                    >
                      {clientes.length === 0 ? (
                        <option value={0}>SISA</option>
                      ) : (
                        clientes.map((cliente) => (
                          <option key={cliente.id} value={cliente.id}>
                            {cliente.razonSocial}
                          </option>
                        ))
                      )}
                    </select>
                    {clientesQuery.isError && (
                      <FieldError>No se pudieron cargar los clientes.</FieldError>
                    )}
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Rol
                    <select
                      data-testid="select-responsable-rol"
                      disabled={referenceDataLoading}
                      className={fieldClassName}
                      {...form.register('idRol', { valueAsNumber: true })}
                    >
                      <option value={0}>Seleccione un rol</option>
                      {roles.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.id} · {role.rol}
                        </option>
                      ))}
                    </select>
                    <FieldError>
                      {rolesQuery.isError
                        ? 'No se pudieron cargar los roles.'
                        : form.formState.errors.idRol?.message}
                    </FieldError>
                  </label>
                </div>
                {dialogError && (
                  <p className="text-sm text-[#FC7000]" role="alert">
                    {dialogError}
                  </p>
                )}
                <div className="flex justify-end gap-3 pt-1">
                  <button
                    type="button"
                    data-testid="button-cancel-responsable"
                    onClick={closeDialog}
                    disabled={saving}
                    className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    data-testid="button-save-responsable"
                    disabled={saving || referenceDataLoading}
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
            aria-labelledby="responsable-delete-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="responsable-delete-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Eliminar Responsable
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#4D4D51]">
              ¿Desea eliminar a{' '}
              <span className="font-semibold text-[#000077]">
                {dialog.responsable.nombre} {dialog.responsable.apellido}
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
                data-testid="button-cancel-delete-responsable"
                onClick={closeDialog}
                disabled={deleting}
                className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                data-testid="button-confirm-delete-responsable"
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
