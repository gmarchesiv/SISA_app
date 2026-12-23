import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import {
  ChevronDown,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { z } from 'zod/v4';
import {
  getListParticipantesQueryKey,
  useCreateParticipante,
  useDeleteParticipante,
  useListApoderados,
  useListClientes,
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
  tipoDocumento: z.enum([
    'DNI',
    'Carnet de Extranjería',
    'Pasaporte',
    'Sin documento',
  ]),
  tipoDocumentoApoderado: z.enum([
    'DNI',
    'Carnet de Extranjería',
    'Pasaporte',
    'Sin documento',
  ]),
  nDocumentoApoderado: z.string(),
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
  consentimiento: z.enum(['Sí', 'No']),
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
  idDepartamento: z.string(),
  idProvincia: z.string(),
  idDistrito: z.string(),
  idCliente: z.string().min(1, 'Seleccione un cliente.'),
  idUnidad: z.string().min(1, 'Seleccione una unidad.'),
});

type ParticipanteFormValues = z.infer<typeof participanteFormSchema>;

interface ParticipanteSearchValues {
  nDocumento: string;
  fechaNacimiento: string;
  idApoderado: string;
  apellidos: string;
  nombres: string;
  sexo: string;
  gestante: string;
  telefono: string;
  correo: string;
  direccion: string;
  idDepartamento: string;
  idProvincia: string;
  idDistrito: string;
  idUnidad: string;
}

const EMPTY_SEARCH: ParticipanteSearchValues = {
  nDocumento: '',
  fechaNacimiento: '',
  idApoderado: '',
  apellidos: '',
  nombres: '',
  sexo: '',
  gestante: '',
  telefono: '',
  correo: '',
  direccion: '',
  idDepartamento: '',
  idProvincia: '',
  idDistrito: '',
  idUnidad: '',
};

const SEARCH_TEXT_FIELDS: Array<{
  name: 'nDocumento' | 'apellidos' | 'nombres' | 'telefono' | 'correo' | 'direccion';
  label: string;
  type: 'text' | 'tel' | 'email';
}> = [
  { name: 'nDocumento', label: 'Nª Documento', type: 'text' },
  { name: 'apellidos', label: 'Apellidos', type: 'text' },
  { name: 'nombres', label: 'Nombres', type: 'text' },
  { name: 'telefono', label: 'Teléfono', type: 'tel' },
  { name: 'correo', label: 'Correo', type: 'email' },
  { name: 'direccion', label: 'Dirección', type: 'text' },
];

const EMPTY_FORM: ParticipanteFormValues = {
  tipoDocumento: 'DNI',
  tipoDocumentoApoderado: 'DNI',
  nDocumentoApoderado: '',
  nDocumento: '',
  fechaNacimiento: '',
  idApoderado: '',
  apellidos: '',
  nombres: '',
  sexo: '',
  gestante: 'No',
  consentimiento: 'No',
  telefono: '',
  correo: '',
  direccion: '',
  idDepartamento: '',
  idProvincia: '',
  idDistrito: '',
  idCliente: '',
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

function isUnder18(fechaNacimiento: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaNacimiento);
  if (!match) return false;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const birthDate = new Date(year, month - 1, day);
  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day
  ) {
    return false;
  }
  const today = new Date();
  let age = today.getFullYear() - year;
  if (
    today.getMonth() + 1 < month ||
    (today.getMonth() + 1 === month && today.getDate() < day)
  ) {
    age -= 1;
  }
  return age >= 0 && age < 18;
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
  const clientesQuery = useListClientes();
  const unidadesQuery = useListUnidades();
  const ubigeoQuery = useListUbigeoCatalogos();
  const createParticipante = useCreateParticipante();
  const updateParticipante = useUpdateParticipante();
  const deleteParticipante = useDeleteParticipante();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [showSearchDialog, setShowSearchDialog] = useState(false);
  const [searchCriteria, setSearchCriteria] =
    useState<ParticipanteSearchValues | null>(null);
  const [searchError, setSearchError] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [selectedConsentFile, setSelectedConsentFile] = useState<File | null>(null);
  const [consentFileError, setConsentFileError] = useState('');
  const form = useForm<ParticipanteFormValues>({
    resolver: zodResolver(participanteFormSchema),
    defaultValues: EMPTY_FORM,
  });
  const searchForm = useForm<ParticipanteSearchValues>({
    defaultValues: EMPTY_SEARCH,
  });

  const participantes = participantesQuery.data ?? [];
  const apoderados = apoderadosQuery.data ?? [];
  const clientes = clientesQuery.data ?? [];
  const unidades = unidadesQuery.data ?? [];
  const departamentos = ubigeoQuery.data?.departamentos ?? [];
  const provincias = ubigeoQuery.data?.provincias ?? [];
  const distritos = ubigeoQuery.data?.distritos ?? [];
  const saving = createParticipante.isPending || updateParticipante.isPending;
  const deleting = deleteParticipante.isPending;
  const selectedAddressDepartmentId =
    Number(form.watch('idDepartamento')) || 0;
  const selectedAddressProvinceId = Number(form.watch('idProvincia')) || 0;
  const selectedClienteId = Number(form.watch('idCliente')) || 0;
  const sinDocumento = form.watch('tipoDocumento') === 'Sin documento';
  const sexoMasculino = form.watch('sexo') === 'Masculino';
  const under18 = isUnder18(form.watch('fechaNacimiento'));
  const tipoDocumentoApoderado = form.watch('tipoDocumentoApoderado');
  const nDocumentoApoderado = form.watch('nDocumentoApoderado');
  const matchedApoderado = apoderados.find(
    (item) =>
      item.tipoDocumento === tipoDocumentoApoderado &&
      item.nDocumento === nDocumentoApoderado.trim(),
  );
  const selectedUnidadId = Number(form.watch('idUnidad')) || 0;
  const selectedUnidad = unidades.find((item) => item.id === selectedUnidadId);
  const unidadesDelCliente = selectedClienteId
    ? unidades.filter((item) => item.idCliente === selectedClienteId)
    : [];
  const addressProvincias = selectedAddressDepartmentId
    ? provincias.filter(
        (item) => item.departamentoId === selectedAddressDepartmentId,
      )
    : [];
  const addressDistritos = selectedAddressProvinceId
    ? distritos.filter(
        (item) => item.provinciaId === selectedAddressProvinceId,
      )
    : [];
  const searchDepartmentId =
    Number(searchForm.watch('idDepartamento')) || 0;
  const searchProvinceId = Number(searchForm.watch('idProvincia')) || 0;
  const searchProvincias = searchDepartmentId
    ? provincias.filter((item) => item.departamentoId === searchDepartmentId)
    : provincias;
  const searchDistritos = searchProvinceId
    ? distritos.filter((item) => item.provinciaId === searchProvinceId)
    : distritos;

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
  const searchResults = useMemo(() => {
    if (!searchCriteria) return [];
    const matchesText = (value: string | null, query: string) =>
      !query.trim() ||
      (value ?? '').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());

    return participantes.filter((participante) => {
      if (!matchesText(participante.nDocumento, searchCriteria.nDocumento)) return false;
      if (
        searchCriteria.fechaNacimiento &&
        participante.fechaNacimiento !== searchCriteria.fechaNacimiento
      ) {
        return false;
      }
      if (
        searchCriteria.idApoderado === '__none__' &&
        participante.idApoderado !== null
      ) {
        return false;
      }
      if (
        searchCriteria.idApoderado &&
        searchCriteria.idApoderado !== '__none__' &&
        participante.idApoderado !== Number(searchCriteria.idApoderado)
      ) {
        return false;
      }
      if (!matchesText(participante.apellidos, searchCriteria.apellidos)) return false;
      if (!matchesText(participante.nombres, searchCriteria.nombres)) return false;
      if (searchCriteria.sexo && participante.sexo !== searchCriteria.sexo) return false;
      if (
        searchCriteria.gestante &&
        participante.gestante !== searchCriteria.gestante
      ) {
        return false;
      }
      if (!matchesText(participante.telefono, searchCriteria.telefono)) return false;
      if (!matchesText(participante.correo, searchCriteria.correo)) return false;
      if (!matchesText(participante.direccion, searchCriteria.direccion)) return false;
      if (
        searchCriteria.idDepartamento &&
        participante.idDepartamento !== Number(searchCriteria.idDepartamento)
      ) {
        return false;
      }
      if (
        searchCriteria.idProvincia &&
        participante.idProvincia !== Number(searchCriteria.idProvincia)
      ) {
        return false;
      }
      if (
        searchCriteria.idDistrito &&
        participante.idDistrito !== Number(searchCriteria.idDistrito)
      ) {
        return false;
      }
      if (
        searchCriteria.idUnidad &&
        participante.idUnidad !== Number(searchCriteria.idUnidad)
      ) {
        return false;
      }
      return true;
    });
  }, [participantes, searchCriteria]);

  function openCreateDialog() {
    form.reset(EMPTY_FORM);
    setSelectedConsentFile(null);
    setConsentFileError('');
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

  function submitSearch(values: ParticipanteSearchValues) {
    const hasCriteria = Object.values(values).some((value) => value.trim() !== '');
    if (!hasCriteria) {
      setSearchError('Ingrese al menos un criterio para buscar.');
      return;
    }
    setSearchError('');
    setSearchCriteria(values);
    setShowSearchDialog(false);
  }

  function openEditDialog(participante: Participante) {
    const unidadParticipante = unidades.find(
      (item) => item.id === participante.idUnidad,
    );
    const apoderado = apoderados.find(
      (item) => item.id === participante.idApoderado,
    );
    form.reset({
      tipoDocumento: participante.tipoDocumento,
      tipoDocumentoApoderado: apoderado?.tipoDocumento ?? 'DNI',
      nDocumentoApoderado: apoderado?.nDocumento ?? '',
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
      consentimiento: participante.consentimiento,
      telefono: participante.telefono ?? '',
      correo: participante.correo ?? '',
      direccion: participante.direccion ?? '',
      idDepartamento:
        participante.idDepartamento === null
          ? ''
          : String(participante.idDepartamento),
      idProvincia:
        participante.idProvincia === null
          ? ''
          : String(participante.idProvincia),
      idDistrito:
        participante.idDistrito === null
          ? ''
          : String(participante.idDistrito),
      idCliente: unidadParticipante ? String(unidadParticipante.idCliente) : '',
      idUnidad:
        participante.idUnidad === null ? '' : String(participante.idUnidad),
    });
    setSelectedConsentFile(null);
    setConsentFileError('');
    setDialogError('');
    setStatusMessage('');
    setDialog({ type: 'edit', participante });
  }

  function closeDialog() {
    setDialog(null);
    setDialogError('');
    setSelectedConsentFile(null);
    setConsentFileError('');
  }

  async function saveParticipante(values: ParticipanteFormValues) {
    if (!dialog || (dialog.type !== 'create' && dialog.type !== 'edit')) return;

    if (
      isUnder18(values.fechaNacimiento) &&
      (!matchedApoderado || Number(values.idApoderado) !== matchedApoderado.id)
    ) {
      setDialogError(
        'Seleccione un Apoderado registrado con el tipo y número de documento ingresados.',
      );
      return;
    }

    const selectedUnit = unidades.find(
      (item) => item.id === Number(values.idUnidad),
    );
    if (
      !selectedUnit ||
      selectedUnit.idCliente !== Number(values.idCliente)
    ) {
      setDialogError('Seleccione una unidad válida para el cliente elegido.');
      return;
    }

    const data = {
      tipoDocumento: values.tipoDocumento,
      nDocumento:
        values.tipoDocumento === 'Sin documento'
          ? '00000000'
          : values.nDocumento.trim(),
      fechaNacimiento: values.fechaNacimiento,
      idApoderado: Number(values.idApoderado) || null,
      apellidos: values.apellidos.trim(),
      nombres: values.nombres.trim(),
      sexo: values.sexo as Participante['sexo'],
      gestante: values.sexo === 'Masculino' ? 'No' : values.gestante,
      telefono: values.telefono.trim() || null,
      correo: values.correo.trim() || null,
      direccion: values.direccion.trim() || null,
      idDepartamento: Number(values.idDepartamento) || null,
      idProvincia: Number(values.idProvincia) || null,
      idDistrito: Number(values.idDistrito) || null,
      idUnidad: selectedUnit.id,
    };

    setDialogError('');
    try {
      if (dialog.type === 'edit') {
        await updateParticipante.mutateAsync({
          id: dialog.participante.id,
          data: {
            ...data,
            consentimiento: values.consentimiento,
          },
        });
        setStatusMessage('Participante actualizado.');
      } else {
        await createParticipante.mutateAsync({ data });
        setStatusMessage('Participante añadido.');
      }
      await queryClient.invalidateQueries({
        queryKey: getListParticipantesQueryKey(),
      });
      setSearchCriteria(null);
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
      setSearchCriteria(null);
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
    clientesQuery.isLoading ||
    unidadesQuery.isLoading ||
    ubigeoQuery.isLoading;

  return (
    <div className="mt-6 space-y-4">
      <div className="space-y-4">
        <div className="text-center">
          <h2 className="font-[Montserrat] text-base font-bold text-[#000077]">
            Participantes registrados
          </h2>
          <p className="mt-1 text-sm text-[#4D4D51]">
            Busque un participante o añada un nuevo registro.
          </p>
        </div>
        <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            data-testid="button-search-participante"
            onClick={openSearchDialog}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#000077]/25 bg-white px-4 text-sm font-semibold text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF]/[0.05]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Buscar participante
          </button>
          <button
            type="button"
            data-testid="button-add-participante"
            onClick={openCreateDialog}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#000077] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Añadir participante
          </button>
        </div>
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
        clientesQuery.isError ||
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

      {searchCriteria && searchResults.length === 0 && (
        <p
          className="rounded-xl border border-[#000077]/12 bg-white p-4 text-sm text-[#4D4D51]"
          data-testid="empty-resultados-participantes"
        >
          No se encontraron participantes con esos criterios.
        </p>
      )}

      {searchCriteria && searchResults.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-[#4D4D51]" role="status">
            {searchResults.length}{' '}
            {searchResults.length === 1 ? 'participante encontrado' : 'participantes encontrados'}.
          </p>
          <div className="overflow-x-auto rounded-xl border border-[#000077]/12 bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="bg-[#000077]/[0.04] text-[#000077]">
              <tr>
                {['Nª Documento', 'Apellidos', 'Nombres', 'Fecha nacimiento', 'Unidad', 'Consentimiento', 'Acciones'].map((heading) => (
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
              {searchResults.map((participante) => (
                <tr
                  key={participante.id}
                  data-testid={`row-participante-${participante.id}`}
                  className="text-[#4D4D51]"
                >
                  <td className="whitespace-nowrap px-4 py-3">
                    {participante.nDocumento}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {participante.apellidos}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-[#000077]">
                    {participante.nombres}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {participante.fechaNacimiento}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {unidadById.get(participante.idUnidad ?? -1) ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {participante.consentimiento}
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
        </div>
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
            aria-labelledby="participante-search-title"
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="participante-search-title"
              className="font-[Montserrat] text-lg font-bold text-[#000077]"
            >
              Buscar participante
            </h2>
            <p className="mt-1 text-sm text-[#4D4D51]">
              Complete uno o varios campos para filtrar los resultados.
            </p>
            <Form {...searchForm}>
              <form
                className="mt-5 space-y-5"
                onSubmit={searchForm.handleSubmit(submitSearch)}
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {SEARCH_TEXT_FIELDS.map(({ name, label, type }) => (
                    <label
                      key={name}
                      className="block text-sm font-semibold text-[#000077]"
                    >
                      {label}
                      <input
                        type={type}
                        data-testid={`input-buscar-participante-${name}`}
                        className={fieldClassName}
                        {...searchForm.register(name)}
                      />
                    </label>
                  ))}
                  <label className="block text-sm font-semibold text-[#000077]">
                    Fecha nacimiento
                    <input
                      type="date"
                      data-testid="input-buscar-participante-fecha-nacimiento"
                      className={fieldClassName}
                      {...searchForm.register('fechaNacimiento')}
                    />
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Apoderado
                    <span className="relative block">
                      <select
                        data-testid="select-buscar-participante-apoderado"
                        className={selectClassName}
                        {...searchForm.register('idApoderado')}
                      >
                        <option value="">Todos</option>
                        <option value="__none__">Sin apoderado</option>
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
                    Sexo
                    <span className="relative block">
                      <select
                        data-testid="select-buscar-participante-sexo"
                        className={selectClassName}
                        {...searchForm.register('sexo')}
                      >
                        <option value="">Todos</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                      </select>
                      <SelectChevron />
                    </span>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Gestante
                    <span className="relative block">
                      <select
                        data-testid="select-buscar-participante-gestante"
                        className={selectClassName}
                        {...searchForm.register('gestante')}
                      >
                        <option value="">Todos</option>
                        <option value="Sí">Sí</option>
                        <option value="No">No</option>
                      </select>
                      <SelectChevron />
                    </span>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Departamento
                    <span className="relative block">
                      <select
                        data-testid="select-buscar-participante-departamento"
                        className={selectClassName}
                        {...searchForm.register('idDepartamento', {
                          onChange: () => {
                            searchForm.setValue('idProvincia', '');
                            searchForm.setValue('idDistrito', '');
                          },
                        })}
                      >
                        <option value="">Todos</option>
                        {departamentos.map((departamento) => (
                          <option key={departamento.id} value={departamento.id}>
                            {departamento.nombre}
                          </option>
                        ))}
                      </select>
                      <SelectChevron />
                    </span>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Provincia
                    <span className="relative block">
                      <select
                        data-testid="select-buscar-participante-provincia"
                        className={selectClassName}
                        disabled={!searchDepartmentId}
                        {...searchForm.register('idProvincia', {
                          onChange: () => {
                            searchForm.setValue('idDistrito', '');
                          },
                        })}
                      >
                        <option value="">Todas</option>
                        {searchProvincias.map((provincia) => (
                          <option key={provincia.id} value={provincia.id}>
                            {provincia.nombre}
                          </option>
                        ))}
                      </select>
                      <SelectChevron />
                    </span>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Distrito
                    <span className="relative block">
                      <select
                        data-testid="select-buscar-participante-distrito"
                        className={selectClassName}
                        disabled={!searchProvinceId}
                        {...searchForm.register('idDistrito')}
                      >
                        <option value="">Todos</option>
                        {searchDistritos.map((distrito) => (
                          <option key={distrito.id} value={distrito.id}>
                            {distrito.nombre}
                          </option>
                        ))}
                      </select>
                      <SelectChevron />
                    </span>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Unidad
                    <span className="relative block">
                      <select
                        data-testid="select-buscar-participante-unidad"
                        className={selectClassName}
                        {...searchForm.register('idUnidad')}
                      >
                        <option value="">Todas</option>
                        {unidades.map((unidad) => (
                          <option key={unidad.id} value={unidad.id}>
                            {unidad.unidad}
                          </option>
                        ))}
                      </select>
                      <SelectChevron />
                    </span>
                  </label>
                </div>
                {searchError && (
                  <p className="text-sm text-[#FC7000]" role="alert">
                    {searchError}
                  </p>
                )}
                <div className="flex justify-end gap-3 pt-1">
                  <button
                    type="button"
                    data-testid="button-cancel-search-participante"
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
                    data-testid="button-submit-search-participante"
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
                    Tipo de documento
                    <span className="relative block">
                      <select
                        data-testid="select-participante-tipo-documento"
                        className={selectClassName}
                        {...form.register('tipoDocumento', {
                          onChange: (event) => {
                            if (event.target.value === 'Sin documento') {
                              form.setValue('nDocumento', '00000000', {
                                shouldDirty: true,
                              });
                            } else if (
                              form.getValues('nDocumento') === '00000000'
                            ) {
                              form.setValue('nDocumento', '', {
                                shouldDirty: true,
                              });
                            }
                          },
                        })}
                      >
                        <option value="DNI">DNI</option>
                        <option value="Carnet de Extranjería">
                          Carnet de Extranjería
                        </option>
                        <option value="Pasaporte">Pasaporte</option>
                        <option value="Sin documento">Sin documento</option>
                      </select>
                      <SelectChevron />
                    </span>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    N° Documento
                    <input
                      autoFocus
                      data-testid="input-participante-documento"
                      maxLength={32}
                      readOnly={sinDocumento}
                      className={`${fieldClassName} ${sinDocumento ? 'read-only:bg-slate-50' : ''}`}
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
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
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
                </div>
                {under18 && (
                  <section
                    aria-labelledby="participante-apoderado-heading"
                    className="space-y-4 rounded-xl border border-[#000077]/12 bg-[#000077]/[0.025] p-4"
                    data-testid="section-participante-apoderado"
                  >
                    <h3
                      id="participante-apoderado-heading"
                      className="font-[Montserrat] text-sm font-bold text-[#000077]"
                    >
                      Apoderado:
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-sm font-semibold text-[#000077]">
                        Tipo de documento
                        <span className="relative block">
                          <select
                            data-testid="select-participante-apoderado-tipo-documento"
                            className={selectClassName}
                            {...form.register('tipoDocumentoApoderado', {
                              onChange: (event) => {
                                const match = apoderados.find(
                                  (item) =>
                                    item.tipoDocumento === event.target.value &&
                                    item.nDocumento ===
                                      form.getValues('nDocumentoApoderado').trim(),
                                );
                                form.setValue(
                                  'idApoderado',
                                  match ? String(match.id) : '',
                                  { shouldDirty: true },
                                );
                              },
                            })}
                          >
                            <option value="DNI">DNI</option>
                            <option value="Carnet de Extranjería">
                              Carnet de Extranjería
                            </option>
                            <option value="Pasaporte">Pasaporte</option>
                            <option value="Sin documento">Sin documento</option>
                          </select>
                          <SelectChevron />
                        </span>
                      </label>
                      <label className="block text-sm font-semibold text-[#000077]">
                        N° Documento
                        <input
                          data-testid="input-participante-apoderado-documento"
                          maxLength={32}
                          className={fieldClassName}
                          {...form.register('nDocumentoApoderado', {
                            onChange: (event) => {
                              const documentNumber = event.target.value.trim();
                              const documentType = form.getValues(
                                'tipoDocumentoApoderado',
                              );
                              const match = apoderados.find(
                                (item) =>
                                  item.tipoDocumento === documentType &&
                                  item.nDocumento === documentNumber,
                              );
                              form.setValue(
                                'idApoderado',
                                match ? String(match.id) : '',
                                { shouldDirty: true },
                              );
                            },
                          })}
                        />
                      </label>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-sm font-semibold text-[#000077]">
                        Apellidos
                        <input
                          data-testid="input-participante-apoderado-apellidos"
                          readOnly
                          value={matchedApoderado?.apellidos ?? ''}
                          placeholder="Se completa desde Apoderado"
                          className={`${fieldClassName} read-only:bg-slate-50`}
                        />
                      </label>
                      <label className="block text-sm font-semibold text-[#000077]">
                        Nombres
                        <input
                          data-testid="input-participante-apoderado-nombres"
                          readOnly
                          value={matchedApoderado?.nombres ?? ''}
                          placeholder="Se completa desde Apoderado"
                          className={`${fieldClassName} read-only:bg-slate-50`}
                        />
                      </label>
                    </div>
                    {nDocumentoApoderado.trim() && !matchedApoderado && (
                      <p
                        className="text-xs text-[#FC7000]"
                        data-testid="text-participante-apoderado-no-encontrado"
                        role="status"
                      >
                        No se encontró un Apoderado con ese tipo y número de documento.
                      </p>
                    )}
                  </section>
                )}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block text-sm font-semibold text-[#000077]">
                    Sexo
                    <span className="relative block">
                      <select
                        data-testid="select-participante-sexo"
                        className={selectClassName}
                        {...form.register('sexo', {
                          onChange: (event) => {
                            if (event.target.value === 'Masculino') {
                              form.setValue('gestante', 'No', {
                                shouldDirty: true,
                              });
                            }
                          },
                        })}
                      >
                        <option value="">Seleccionar...</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                      </select>
                      <SelectChevron />
                    </span>
                    <FieldError>{form.formState.errors.sexo?.message}</FieldError>
                  </label>
                  {!sexoMasculino && (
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
                  )}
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
                  <div className="sm:col-span-2 lg:col-span-3">
                    <p className="text-sm font-semibold text-[#000077]">
                      Ubicación de la dirección
                    </p>
                    <div className="mt-1 grid gap-4 sm:grid-cols-3">
                      <label className="block text-sm font-medium text-[#000077]">
                        Departamento
                        <span className="relative block">
                          <select
                            data-testid="select-participante-departamento"
                            className={selectClassName}
                            value={form.watch('idDepartamento')}
                            onChange={(event) => {
                              form.setValue('idDepartamento', event.target.value);
                              form.setValue('idProvincia', '');
                              form.setValue('idDistrito', '');
                            }}
                          >
                            <option value="">Seleccionar...</option>
                            {departamentos.map((departamento) => (
                              <option key={departamento.id} value={departamento.id}>
                                {departamento.nombre}
                              </option>
                            ))}
                          </select>
                          <SelectChevron />
                        </span>
                      </label>
                      <label className="block text-sm font-medium text-[#000077]">
                        Provincia
                        <span className="relative block">
                          <select
                            data-testid="select-participante-provincia"
                            className={selectClassName}
                            value={form.watch('idProvincia')}
                            disabled={!selectedAddressDepartmentId}
                            onChange={(event) => {
                              form.setValue('idProvincia', event.target.value);
                              form.setValue('idDistrito', '');
                            }}
                          >
                            <option value="">Seleccionar...</option>
                            {addressProvincias.map((provincia) => (
                              <option key={provincia.id} value={provincia.id}>
                                {provincia.nombre}
                              </option>
                            ))}
                          </select>
                          <SelectChevron />
                        </span>
                      </label>
                      <label className="block text-sm font-medium text-[#000077]">
                        Distrito
                        <span className="relative block">
                          <select
                            data-testid="select-participante-distrito"
                            className={selectClassName}
                            value={form.watch('idDistrito')}
                            disabled={!selectedAddressProvinceId}
                            onChange={(event) =>
                              form.setValue('idDistrito', event.target.value)
                            }
                          >
                            <option value="">Seleccionar...</option>
                            {addressDistritos.map((distrito) => (
                              <option key={distrito.id} value={distrito.id}>
                                {distrito.nombre}
                              </option>
                            ))}
                          </select>
                          <SelectChevron />
                        </span>
                      </label>
                    </div>
                  </div>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Cliente
                    <span className="relative block">
                      <select
                        data-testid="select-participante-cliente"
                        className={selectClassName}
                        {...form.register('idCliente', {
                          onChange: () => {
                            form.setValue('idUnidad', '');
                          },
                        })}
                      >
                        <option value="">Seleccionar cliente...</option>
                        {clientes.map((cliente) => (
                          <option key={cliente.id} value={cliente.id}>
                            {cliente.razonSocial}
                          </option>
                        ))}
                      </select>
                      <SelectChevron />
                    </span>
                    <FieldError>
                      {form.formState.errors.idCliente?.message}
                    </FieldError>
                  </label>
                  <label className="block text-sm font-semibold text-[#000077]">
                    Unidad
                    <span className="relative block">
                      <select
                        data-testid="select-participante-unidad"
                        className={selectClassName}
                        disabled={!selectedClienteId}
                        {...form.register('idUnidad')}
                      >
                        <option value="">
                          {selectedClienteId
                            ? 'Seleccionar unidad...'
                            : 'Seleccione primero un cliente...'}
                        </option>
                        {unidadesDelCliente.map((unidad) => (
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
                  <div className="sm:col-span-2 lg:col-span-3">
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
                      Ubicación correspondiente a la unidad seleccionada.
                    </p>
                  </div>
                  {dialog.type === 'edit' && (
                    <label className="block text-sm font-semibold text-[#000077]">
                      Consentimiento
                      <span className="relative block">
                        <select
                          data-testid="select-participante-consentimiento"
                          className={selectClassName}
                          {...form.register('consentimiento')}
                        >
                          <option value="No">No</option>
                          <option value="Sí">Sí</option>
                        </select>
                        <SelectChevron />
                      </span>
                    </label>
                  )}
                  <div className="block text-sm font-semibold text-[#000077]">
                    Archivo de consentimiento
                    <div className="mt-1">
                      <label
                        htmlFor="participante-consentimiento-file"
                        data-testid="button-upload-consentimiento"
                        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#000077]/20 bg-white px-3 text-sm font-semibold text-[#000077] transition-colors hover:border-[#1367FF] hover:text-[#1367FF]"
                      >
                        <Upload className="h-4 w-4" aria-hidden="true" />
                        Seleccionar archivo
                      </label>
                      <input
                        id="participante-consentimiento-file"
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                        data-testid="input-participante-consentimiento-file"
                        aria-describedby="consentimiento-file-note"
                        className="sr-only"
                        onChange={(event) => {
                          const file = event.currentTarget.files?.[0] ?? null;
                          if (file && !/\.(jpe?g|png|pdf)$/i.test(file.name)) {
                            setConsentFileError(
                              'Seleccione un archivo JPG, PNG o PDF.',
                            );
                            setSelectedConsentFile(null);
                            event.currentTarget.value = '';
                            return;
                          }
                          setConsentFileError('');
                          setSelectedConsentFile(file);
                        }}
                      />
                    </div>
                    <p
                      id="consentimiento-file-note"
                      className="mt-1 text-xs font-normal text-[#4D4D51]"
                    >
                      JPG, PNG o PDF. El archivo se selecciona localmente y todavía no se guarda ni se envía.
                    </p>
                    {selectedConsentFile && (
                      <p
                        className="mt-1 truncate text-xs font-normal text-[#000077]"
                        data-testid="text-participante-consentimiento-file"
                      >
                        {selectedConsentFile.name}
                      </p>
                    )}
                    {consentFileError && (
                      <p className="mt-1 text-xs font-normal text-[#FC7000]" role="alert">
                        {consentFileError}
                      </p>
                    )}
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
