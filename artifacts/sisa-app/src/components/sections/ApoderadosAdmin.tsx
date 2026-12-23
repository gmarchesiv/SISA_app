import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { z } from 'zod/v4';
import {
  getListApoderadosQueryKey,
  useCreateApoderado,
  useDeleteApoderado,
  useListApoderados,
  useUpdateApoderado,
  type Apoderado,
} from '@workspace/api-client-react';
import { Form } from '@/components/ui/form';

type DialogState =
  | { type: 'create' }
  | { type: 'edit'; apoderado: Apoderado }
  | { type: 'delete'; apoderado: Apoderado }
  | null;

const apoderadoFormSchema = z.object({
  tipoDocumento: z.enum([
    'DNI',
    'Carnet de Extranjería',
    'Pasaporte',
    'Sin documento',
  ]),
  nDocumento: z
    .string()
    .min(1, 'Ingrese el número de documento.')
    .max(32, 'El número de documento no puede superar 32 caracteres.')
    .refine((value) => value.trim().length > 0, 'Ingrese el número de documento.'),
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
  telefono: z
    .string()
    .max(20, 'El teléfono no puede superar 20 caracteres.')
    .refine(
      (value) => value.trim() === '' || /^[0-9+() -]+$/.test(value.trim()),
      'Use solo números, espacios, paréntesis, + o guiones.',
    ),
  correo: z
    .string()
    .max(254, 'El correo es demasiado largo.')
    .refine(
      (value) => value.trim() === '' || z.string().email().safeParse(value.trim()).success,
      'Ingrese un correo válido o deje el campo vacío.',
    ),
});

type ApoderadoFormValues = z.infer<typeof apoderadoFormSchema>;

interface ApoderadoSearchValues {
  nDocumento: string;
  apellidos: string;
  nombres: string;
  telefono: string;
  correo: string;
}

const EMPTY_SEARCH: ApoderadoSearchValues = {
  nDocumento: '',
  apellidos: '',
  nombres: '',
  telefono: '',
  correo: '',
};

const SEARCH_FIELDS: Array<{
  name: keyof ApoderadoSearchValues;
  label: string;
  type: 'text' | 'tel' | 'email';
}> = [
  { name: 'nDocumento', label: 'Nª Documento', type: 'text' },
  { name: 'apellidos', label: 'Apellidos', type: 'text' },
  { name: 'nombres', label: 'Nombres', type: 'text' },
  { name: 'telefono', label: 'Teléfono', type: 'tel' },
  { name: 'correo', label: 'Correo', type: 'email' },
];

const EMPTY_FORM: ApoderadoFormValues = {
  tipoDocumento: 'DNI',
  nDocumento: '',
  apellidos: '',
  nombres: '',
  telefono: '',
  correo: '',
};

const fieldClassName =
  'mt-1 h-10 w-full rounded-lg border border-[#000077]/20 bg-white px-3 text-sm text-[#000077] outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/15 disabled:bg-slate-50';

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

export default function ApoderadosAdmin() {
  const queryClient = useQueryClient();
  const apoderadosQuery = useListApoderados();
  const createApoderado = useCreateApoderado();
  const updateApoderado = useUpdateApoderado();
  const deleteApoderado = useDeleteApoderado();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [showSearchDialog, setShowSearchDialog] = useState(false);
  const [searchCriteria, setSearchCriteria] =
    useState<ApoderadoSearchValues | null>(null);
  const [searchError, setSearchError] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const form = useForm<ApoderadoFormValues>({
    resolver: zodResolver(apoderadoFormSchema),
    defaultValues: EMPTY_FORM,
  });
  const searchForm = useForm<ApoderadoSearchValues>({
    defaultValues: EMPTY_SEARCH,
  });

  const apoderados = apoderadosQuery.data ?? [];
  const saving = createApoderado.isPending || updateApoderado.isPending;
  const deleting = deleteApoderado.isPending;
  const searchResults = searchCriteria
    ? apoderados.filter((apoderado) => {
        const matches = (value: string | null, query: string) =>
          !query.trim() ||
          (value ?? '').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
        return (
          matches(apoderado.nDocumento, searchCriteria.nDocumento) &&
          matches(apoderado.apellidos, searchCriteria.apellidos) &&
          matches(apoderado.nombres, searchCriteria.nombres) &&
          matches(apoderado.telefono, searchCriteria.telefono) &&
          matches(apoderado.correo, searchCriteria.correo)
        );
      })
    : [];

  function openCreateDialog() {
    form.reset(EMPTY_FORM);
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'create' });
  }

  function openSearchDialog() {
    searchForm.reset(EMPTY_SEARCH);
    setSearchError('');
    setStatusMessage('');
    setShowSearchDialog(true);
  }

  function submitSearch(values: ApoderadoSearchValues) {
    if (!Object.values(values).some((value) => value.trim() !== '')) {
      setSearchError('Ingrese al menos un criterio para buscar.');
      return;
    }
    setSearchError('');
    setSearchCriteria(values);
    setShowSearchDialog(false);
  }

  function openEditDialog(apoderado: Apoderado) {
    form.reset({
      tipoDocumento: apoderado.tipoDocumento,
      nDocumento: apoderado.nDocumento,
      apellidos: apoderado.apellidos,
      nombres: apoderado.nombres,
      telefono: apoderado.telefono ?? '',
      correo: apoderado.correo ?? '',
    });
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'edit', apoderado });
  }

  function closeDialog() {
    setDialog(null);
    setDialogError('');
  }

  async function saveApoderado(values: ApoderadoFormValues) {
    if (!dialog || (dialog.type !== 'create' && dialog.type !== 'edit')) return;

    const data = {
      tipoDocumento: values.tipoDocumento,
      nDocumento: values.nDocumento.trim(),
      apellidos: values.apellidos.trim(),
      nombres: values.nombres.trim(),
      telefono: values.telefono.trim() || null,
      correo: values.correo.trim() || null,
    };

    setDialogError('');
    try {
      if (dialog.type === 'edit') {
        await updateApoderado.mutateAsync({
          id: dialog.apoderado.id,
          data,
        });
        setStatusMessage('Apoderado actualizado.');
      } else {
        await createApoderado.mutateAsync({ data });
        setStatusMessage('Apoderado añadido.');
      }
      await queryClient.invalidateQueries({
        queryKey: getListApoderadosQueryKey(),
      });
      setSearchCriteria(null);
      closeDialog();
    } catch (error) {
      setDialogError(getErrorMessage(error, 'No se pudo guardar el apoderado.'));
    }
  }

  async function confirmDelete() {
    if (dialog?.type !== 'delete') return;

    setDialogError('');
    try {
      await deleteApoderado.mutateAsync({ id: dialog.apoderado.id });
      await queryClient.invalidateQueries({
        queryKey: getListApoderadosQueryKey(),
      });
      setStatusMessage('Apoderado eliminado.');
      setSearchCriteria(null);
      closeDialog();
    } catch (error) {
      setDialogError(getErrorMessage(error, 'No se pudo eliminar el apoderado.'));
    }
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="space-y-4">
        <div className="text-center">
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Apoderados registrados
          </h2>
          <p className="mt-1 text-sm text-[#4D4D51]">
            Busque un apoderado o añada un nuevo registro.
          </p>
        </div>
        <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            data-testid="button-search-apoderado"
            onClick={openSearchDialog}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#000077]/25 bg-white px-4 text-sm font-semibold text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF]/[0.05]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Buscar Apoderado
          </button>
          <button
            type="button"
            data-testid="button-add-apoderado"
            onClick={openCreateDialog}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Añadir Apoderado
          </button>
        </div>
      </div>

      {statusMessage && (
        <p
          className="text-sm font-medium text-[#000077]"
          data-testid="status-apoderados"
          role="status"
        >
          {statusMessage}
        </p>
      )}

      {apoderadosQuery.isLoading && (
        <p className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]">
          Cargando apoderados...
        </p>
      )}
      {apoderadosQuery.isError && (
        <div className="rounded-xl border border-[#FC7000]/30 bg-white p-4">
          <p className="text-sm text-[#FC7000]" role="alert">
            No se pudieron cargar los apoderados: {apoderadosQuery.error.message}
          </p>
          <button
            type="button"
            data-testid="button-retry-apoderados"
            onClick={() => void apoderadosQuery.refetch()}
            className="mt-3 text-sm font-semibold text-[#000077] underline"
          >
            Reintentar
          </button>
        </div>
      )}
      {searchCriteria && searchResults.length === 0 && (
        <p
          className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]"
          data-testid="empty-resultados-apoderados"
        >
          No se encontraron apoderados con esos criterios.
        </p>
      )}
      {searchCriteria && searchResults.length > 0 && (
        <>
        <p className="text-sm text-[#4D4D51]" role="status">
          {searchResults.length}{' '}
          {searchResults.length === 1 ? 'apoderado encontrado' : 'apoderados encontrados'}.
        </p>
        <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[1000px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                {['Tipo de documento', 'Nª Documento', 'Apellidos', 'Nombres', 'Teléfono', 'Correo', 'Acciones'].map((heading) => (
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
              {searchResults.map((apoderado) => (
                <tr
                  key={apoderado.id}
                  data-testid={`row-apoderado-${apoderado.id}`}
                  className="text-[#4D4D51]"
                >
                  <td className="px-4 py-3">{apoderado.tipoDocumento}</td>
                  <td className="px-4 py-3">{apoderado.nDocumento}</td>
                  <td className="px-4 py-3">{apoderado.apellidos}</td>
                  <td className="px-4 py-3 font-medium text-[#000077]">{apoderado.nombres}</td>
                  <td className="px-4 py-3">{apoderado.telefono ?? '—'}</td>
                  <td className="px-4 py-3">{apoderado.correo ?? '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        title="Editar"
                        aria-label={`Editar apoderado ${apoderado.nombres} ${apoderado.apellidos}`}
                        data-testid={`button-edit-apoderado-${apoderado.id}`}
                        onClick={() => openEditDialog(apoderado)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#000077]/15 bg-white text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title="Eliminar"
                        aria-label={`Eliminar apoderado ${apoderado.nombres} ${apoderado.apellidos}`}
                        data-testid={`button-delete-apoderado-${apoderado.id}`}
                        onClick={() => {
                          setDialogError('');
                          setDialog({ type: 'delete', apoderado });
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
        </>
      )}

      {showSearchDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000077]/35 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowSearchDialog(false);
              setSearchError('');
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="apoderado-search-title"
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="apoderado-search-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Buscar Apoderado
            </h2>
            <p className="mt-1 text-sm text-[#4D4D51]">
              Complete uno o varios campos para filtrar los resultados.
            </p>
            <Form {...searchForm}>
              <form
                className="mt-5 space-y-4"
                onSubmit={searchForm.handleSubmit(submitSearch)}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  {SEARCH_FIELDS.map(({ name, label, type }) => (
                    <label
                      key={name}
                      className="block text-sm font-semibold text-[#000077]"
                    >
                      {label}
                      <input
                        type={type}
                        data-testid={`input-buscar-apoderado-${name}`}
                        className={fieldClassName}
                        {...searchForm.register(name)}
                      />
                    </label>
                  ))}
                </div>
                {searchError && (
                  <p className="text-sm text-[#FC7000]" role="alert">
                    {searchError}
                  </p>
                )}
                <div className="flex justify-end gap-3 pt-1">
                  <button
                    type="button"
                    data-testid="button-cancel-search-apoderado"
                    onClick={() => {
                      setShowSearchDialog(false);
                      setSearchError('');
                    }}
                    className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    data-testid="button-submit-search-apoderado"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                    Buscar
                  </button>
                </div>
              </form>
            </Form>
          </section>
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
            aria-labelledby="apoderado-form-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="apoderado-form-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              {dialog.type === 'edit' ? 'Editar Apoderado' : 'Añadir Apoderado'}
            </h2>
            <Form {...form}>
              <form className="mt-5 space-y-4" onSubmit={form.handleSubmit(saveApoderado)}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-[#000077]">
                    Tipo de documento
                    <select
                      data-testid="select-apoderado-tipo-documento"
                      className={fieldClassName}
                      {...form.register('tipoDocumento')}
                    >
                      <option value="DNI">DNI</option>
                      <option value="Carnet de Extranjería">
                        Carnet de Extranjería
                      </option>
                      <option value="Pasaporte">Pasaporte</option>
                      <option value="Sin documento">Sin documento</option>
                    </select>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Nª Documento
                    <input
                      autoFocus
                      data-testid="input-apoderado-documento"
                      maxLength={32}
                      className={fieldClassName}
                      {...form.register('nDocumento')}
                    />
                    <FieldError>{form.formState.errors.nDocumento?.message}</FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Apellidos
                    <input
                      data-testid="input-apoderado-apellidos"
                      maxLength={120}
                      className={fieldClassName}
                      {...form.register('apellidos')}
                    />
                    <FieldError>{form.formState.errors.apellidos?.message}</FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Nombres
                    <input
                      data-testid="input-apoderado-nombres"
                      maxLength={120}
                      className={fieldClassName}
                      {...form.register('nombres')}
                    />
                    <FieldError>{form.formState.errors.nombres?.message}</FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Teléfono
                    <input
                      data-testid="input-apoderado-telefono"
                      type="tel"
                      maxLength={20}
                      className={fieldClassName}
                      {...form.register('telefono')}
                    />
                    <FieldError>{form.formState.errors.telefono?.message}</FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077] sm:col-span-2">
                    Correo
                    <input
                      data-testid="input-apoderado-correo"
                      type="email"
                      maxLength={254}
                      className={fieldClassName}
                      {...form.register('correo')}
                    />
                    <FieldError>{form.formState.errors.correo?.message}</FieldError>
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
                    data-testid="button-cancel-apoderado"
                    onClick={closeDialog}
                    disabled={saving}
                    className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    data-testid="button-save-apoderado"
                    disabled={saving}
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
            aria-labelledby="apoderado-delete-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="apoderado-delete-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Eliminar Apoderado
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#4D4D51]">
              ¿Desea eliminar a{' '}
              <span className="font-semibold text-[#000077]">
                {dialog.apoderado.nombres} {dialog.apoderado.apellidos}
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
                data-testid="button-cancel-delete-apoderado"
                onClick={closeDialog}
                disabled={deleting}
                className="h-10 rounded-lg border border-[#000077]/20 px-4 text-sm font-semibold text-[#000077] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                data-testid="button-confirm-delete-apoderado"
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
