import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type FormEvent,
} from 'react';
import {
  getGetGestionaAnemiaQueryKey,
  type GestionaAnemia,
  type GestionaAnemiaInput,
  useListEstablecimientos,
  useListResponsables,
  useGetGestionaAnemia,
  useUpsertGestionaAnemia,
  type Caso,
  type Responsable,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ChevronDown,
  ClipboardList,
  Droplet,
  HeartPulse,
  Pencil,
  Save,
  Search,
  Stethoscope,
  Thermometer,
  X,
} from 'lucide-react';
import GestionaAnemiaLookup from '@/components/sections/GestionaAnemiaLookup';
import { usePadronRecords } from '@/components/sections/usePadronRecords';

export type GestionaSubSectionId =
  | 'anemia'
  | 'dengue'
  | 'tuberculosis'
  | 'diabetes_hipertension';

interface GestionaButtonItem {
  id: GestionaSubSectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const GESTIONA_BUTTONS: GestionaButtonItem[] = [
  { id: 'anemia', label: 'Anemia', icon: Droplet },
  { id: 'dengue', label: 'Dengue', icon: Thermometer },
  { id: 'tuberculosis', label: 'Tuberculosis', icon: Stethoscope },
  {
    id: 'diabetes_hipertension',
    label: 'Diabetes e Hipertensión',
    icon: HeartPulse,
  },
];

interface GestionaViewProps {
  activeSubSection: GestionaSubSectionId | null;
  onSelectSubSection: (id: GestionaSubSectionId | null) => void;
  onContinueAcompanaAnemia: () => void;
}

export default function GestionaView({
  activeSubSection,
  onSelectSubSection,
  onContinueAcompanaAnemia,
}: GestionaViewProps) {
  const { participantes, apoderados } = usePadronRecords();
  const { data: establecimientos = [] } = useListEstablecimientos();
  const responsablesQuery = useListResponsables();
  const queryClient = useQueryClient();
  const [casoEnGestion, setCasoEnGestion] = useState<Caso | null>(null);
  const [responsableQuery, setResponsableQuery] = useState('');
  const [responsableMenuOpen, setResponsableMenuOpen] = useState(false);
  const [selectedResponsable, setSelectedResponsable] =
    useState<Responsable | null>(null);
  const [contactoLlamada, setContactoLlamada] = useState<string | null>(null);
  const [segundoContacto, setSegundoContacto] = useState<string | null>(null);
  const [asistioEstablecimiento, setAsistioEstablecimiento] = useState<
    string | null
  >(null);
  const [establecimientoDestino, setEstablecimientoDestino] = useState('');
  const [responsableReceptor, setResponsableReceptor] = useState('');
  const [fechaAtencionDestino, setFechaAtencionDestino] = useState('');
  const [recibioSuplementacion, setRecibioSuplementacion] = useState<
    string | null
  >(null);
  const [tipoSuplementacion, setTipoSuplementacion] = useState('');
  const [otroTipoSuplementacion, setOtroTipoSuplementacion] = useState('');
  const [quienEntrega, setQuienEntrega] = useState('');
  const [otroQuienEntrega, setOtroQuienEntrega] = useState('');
  const [fechaInicioSuplementacion, setFechaInicioSuplementacion] =
    useState('');
  const [motivoNoAcudio, setMotivoNoAcudio] = useState('');
  const [motivoCierreGestiona, setMotivoCierreGestiona] = useState('');
  const [observacionesGestiona, setObservacionesGestiona] = useState('');
  const [faseGestionaCerrada, setFaseGestionaCerrada] = useState(false);
  const [faseAcompanaCerrada, setFaseAcompanaCerrada] = useState(false);
  const [editandoRespuestas, setEditandoRespuestas] = useState(false);
  const [errorGuardadoGestiona, setErrorGuardadoGestiona] = useState('');
  const [estadoGuardadoGestiona, setEstadoGuardadoGestiona] = useState('');
  const respuestasGestionaQuery = useGetGestionaAnemia(
    casoEnGestion?.numeroCaso ?? '',
    { query: { enabled: Boolean(casoEnGestion) } },
  );
  const guardarRespuestasGestiona = useUpsertGestionaAnemia();
  const casoHidratadoRef = useRef<string | null>(null);
  const responsableDropdownRef = useRef<HTMLDivElement>(null);
  const currentSubItem =
    GESTIONA_BUTTONS.find((item) => item.id === activeSubSection) ?? null;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        responsableDropdownRef.current &&
        !responsableDropdownRef.current.contains(event.target as Node)
      ) {
        setResponsableMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const responsables = responsablesQuery.data ?? [];
  function aplicarRespuestasGestiona(respuestas: GestionaAnemia) {
    const responsable = respuestas.responsableId
      ? responsables.find((item) => item.id === respuestas.responsableId) ??
        null
      : null;
    setSelectedResponsable(responsable);
    setResponsableQuery(
      responsable
        ? `${responsable.nombre} ${responsable.apellido}`
        : (respuestas.responsableNombre ?? ''),
    );
    setContactoLlamada(respuestas.contactoLlamada);
    setSegundoContacto(respuestas.segundoContacto);
    setAsistioEstablecimiento(respuestas.asistioEstablecimiento);
    setEstablecimientoDestino(respuestas.establecimientoDestino ?? '');
    setResponsableReceptor(respuestas.responsableReceptor ?? '');
    setFechaAtencionDestino(respuestas.fechaAtencionDestino ?? '');
    setRecibioSuplementacion(respuestas.recibioSuplementacion);
    setTipoSuplementacion(respuestas.tipoSuplementacion ?? '');
    setOtroTipoSuplementacion(respuestas.otroTipoSuplementacion ?? '');
    setQuienEntrega(respuestas.quienEntrega ?? '');
    setOtroQuienEntrega(respuestas.otroQuienEntrega ?? '');
    setFechaInicioSuplementacion(respuestas.fechaInicioSuplementacion ?? '');
    setMotivoNoAcudio(respuestas.motivoNoAcudio ?? '');
    setMotivoCierreGestiona(respuestas.motivoCierreGestiona ?? '');
    setObservacionesGestiona(respuestas.observacionesGestiona ?? '');
    setFaseGestionaCerrada(respuestas.faseGestionaCerrada);
    setFaseAcompanaCerrada(respuestas.faseAcompanaCerrada);
  }

  useEffect(() => {
    const respuestas = respuestasGestionaQuery.data;
    if (
      !respuestas ||
      respuestas.numeroCaso !== casoEnGestion?.numeroCaso ||
      casoHidratadoRef.current === respuestas.numeroCaso
    ) {
      return;
    }

    aplicarRespuestasGestiona(respuestas);
    setEditandoRespuestas(false);
    setErrorGuardadoGestiona('');
    setEstadoGuardadoGestiona('');
    casoHidratadoRef.current = respuestas.numeroCaso;
  }, [
    casoEnGestion?.numeroCaso,
    respuestasGestionaQuery.data,
    responsables,
  ]);

  useEffect(() => {
    const respuestas = respuestasGestionaQuery.data;
    if (
      editandoRespuestas ||
      !respuestas ||
      respuestas.numeroCaso !== casoEnGestion?.numeroCaso ||
      respuestas.responsableId === null
    ) {
      return;
    }
    const responsable = responsables.find(
      (item) => item.id === respuestas.responsableId,
    );
    if (responsable) {
      setSelectedResponsable(responsable);
      setResponsableQuery(`${responsable.nombre} ${responsable.apellido}`);
    }
  }, [
    casoEnGestion?.numeroCaso,
    editandoRespuestas,
    respuestasGestionaQuery.data,
    responsables,
  ]);

  const filteredResponsables = responsables.filter((responsable) =>
    `${responsable.nombre} ${responsable.apellido}`
      .toLowerCase()
      .includes(responsableQuery.trim().toLowerCase()),
  );

  function seleccionarCaso(caso: Caso) {
    setCasoEnGestion(caso);
    casoHidratadoRef.current = null;
    setEditandoRespuestas(false);
    setErrorGuardadoGestiona('');
    setEstadoGuardadoGestiona('');
    setContactoLlamada(null);
    setSegundoContacto(null);
    setAsistioEstablecimiento(null);
    setEstablecimientoDestino('');
    setResponsableReceptor('');
    setFechaAtencionDestino('');
    setRecibioSuplementacion(null);
    setTipoSuplementacion('');
    setOtroTipoSuplementacion('');
    setQuienEntrega('');
    setOtroQuienEntrega('');
    setFechaInicioSuplementacion('');
    setMotivoNoAcudio('');
    setMotivoCierreGestiona('');
    setObservacionesGestiona('');
    setSelectedResponsable(null);
    setResponsableQuery('');
    setFaseGestionaCerrada(false);
    setFaseAcompanaCerrada(false);
  }

  function cancelarEdicionGestiona() {
    if (respuestasGestionaQuery.data) {
      aplicarRespuestasGestiona(respuestasGestionaQuery.data);
    }
    setEditandoRespuestas(false);
    setErrorGuardadoGestiona('');
    setEstadoGuardadoGestiona('');
  }

  async function guardarGestiona(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!casoEnGestion || !editandoRespuestas) return;

    const data: GestionaAnemiaInput = {
      responsableId: selectedResponsable?.id ?? null,
      responsableNombre: responsableQuery.trim() || null,
      contactoLlamada,
      segundoContacto,
      asistioEstablecimiento,
      establecimientoDestino: establecimientoDestino || null,
      responsableReceptor: responsableReceptor || null,
      fechaAtencionDestino: fechaAtencionDestino || null,
      recibioSuplementacion,
      tipoSuplementacion: tipoSuplementacion || null,
      otroTipoSuplementacion: otroTipoSuplementacion || null,
      quienEntrega: quienEntrega || null,
      otroQuienEntrega: otroQuienEntrega || null,
      fechaInicioSuplementacion: fechaInicioSuplementacion || null,
      motivoNoAcudio: motivoNoAcudio || null,
      motivoCierreGestiona: motivoCierreGestiona || null,
      observacionesGestiona: observacionesGestiona || null,
      faseGestionaCerrada,
      faseAcompanaCerrada,
    };

    setErrorGuardadoGestiona('');
    setEstadoGuardadoGestiona('');
    try {
      const saved = await guardarRespuestasGestiona.mutateAsync({
        numeroCaso: casoEnGestion.numeroCaso,
        data,
      });
      queryClient.setQueryData(
        getGetGestionaAnemiaQueryKey(casoEnGestion.numeroCaso),
        saved,
      );
      setEditandoRespuestas(false);
      setEstadoGuardadoGestiona('Respuestas guardadas.');
    } catch {
      setErrorGuardadoGestiona(
        'No se pudieron guardar las respuestas. Intente nuevamente.',
      );
    }
  }

  if (casoEnGestion) {
    const nombreParticipante =
      `${casoEnGestion.apellidosParticipante}, ${casoEnGestion.nombresParticipante}`;
    const edad = `${casoEnGestion.edad} ${
      casoEnGestion.edad === 1 ? 'año' : 'años'
    }`;
    const telefonoSeguimiento =
      casoEnGestion.edad < 18
        ? casoEnGestion.telefonoApoderado
        : casoEnGestion.telefonoParticipante;
    const etiquetaTelefono =
      casoEnGestion.edad < 18
        ? 'Teléfono del apoderado'
        : 'Teléfono del participante';
    const esCasoGestante = casoEnGestion.esGestante;
    const esCasoMenorUnAno =
      casoEnGestion.esMenorUnAno || casoEnGestion.edad === 0;
    const esCasoNinosUnoDos =
      casoEnGestion.esNinosUnoDos ||
      casoEnGestion.edad === 1 ||
      casoEnGestion.edad === 2;
    const esCasoNinosTresCuatro =
      casoEnGestion.esNinosTresCuatro ||
      casoEnGestion.edad === 3 ||
      casoEnGestion.edad === 4;
    const esCasoNinosCincoOnce =
      casoEnGestion.esNinosCincoOnce ||
      (casoEnGestion.edad >= 5 && casoEnGestion.edad <= 11);
    const esCasoNino =
      esCasoMenorUnAno ||
      esCasoNinosUnoDos ||
      esCasoNinosTresCuatro ||
      esCasoNinosCincoOnce;
    const fichaTitle = esCasoGestante
      ? 'Ficha Gestiona Anemia - Gestantes'
      : esCasoMenorUnAno
        ? 'Ficha Gestiona Anemia - Niños Menores de 1 Año'
        : esCasoNinosUnoDos
          ? 'Ficha Gestiona Anemia - Niños 1 y 2 años'
          : esCasoNinosTresCuatro
            ? 'Ficha Gestiona Anemia - Niños 3 y 4 años'
            : esCasoNinosCincoOnce
              ? 'Ficha Gestiona Anemia - Niños 5 a 11 años'
              : 'Ficha Gestiona Anemia - Adolescentes';
    const preguntaContactoLlamada = esCasoGestante
      ? '3. ¿Se logró el contacto por llamada con la gestante o su apoderado?'
      : esCasoNino
        ? '3. ¿Se logró el contacto por llamada con el niño o su apoderado?'
        : '3. ¿Se logró el contacto por llamada con el adolescente o su apoderado?';
    const preguntaAsistenciaDestino = esCasoGestante
      ? '4. ¿La gestante derivada acudió al establecimiento de destino? *'
      : esCasoNino
        ? '4. ¿El niño derivado acudió al establecimiento de destino? *'
        : '4. ¿El adolescente derivado acudió al establecimiento de destino? *';
    const preguntaMotivoNoAcudio = esCasoGestante
      ? '12. Motivo por el que la gestante derivada no acudió al establecimiento de destino'
      : esCasoNino
        ? '12. Motivo por el que el niño derivado no acudió al establecimiento de destino'
        : '12. Motivo por el que el adolescente derivado no acudió al establecimiento de destino';
    const puedeMostrarMotivoCierre =
      (asistioEstablecimiento === 'no' && motivoNoAcudio !== '') ||
      (asistioEstablecimiento === 'si' && recibioSuplementacion !== null);

    return (
      <section
        aria-label={fichaTitle}
        className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
      >
        <form
          onSubmit={(event) => void guardarGestiona(event)}
          className="overflow-hidden rounded-2xl border border-[#000077]/14 bg-white shadow-[0_8px_30px_-14px_rgba(0,0,119,0.12)]"
        >
          <div
            className="h-1.5 w-full bg-gradient-to-r from-white via-[#1367FF] to-[#000077]"
            aria-hidden="true"
          />
          <div className="flex items-center justify-between gap-3 px-6 pt-5 sm:px-8">
            <button
              type="button"
              data-testid="button-back-to-gestiona-case-search"
              disabled={guardarRespuestasGestiona.isPending}
              onClick={() => {
                if (
                  editandoRespuestas &&
                  !window.confirm(
                    'Si vuelve a buscar el caso, perderá los cambios sin guardar. ¿Desea continuar?',
                  )
                ) {
                  return;
                }
                if (editandoRespuestas) cancelarEdicionGestiona();
                setCasoEnGestion(null);
                casoHidratadoRef.current = null;
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#000077] transition-colors hover:bg-[#000077]/[0.06] disabled:cursor-wait disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Volver a buscar el caso
            </button>
            <button
              type="submit"
              data-testid="button-save-respuestas-gestiona-header"
              disabled={
                !editandoRespuestas ||
                guardarRespuestasGestiona.isPending ||
                !respuestasGestionaQuery.data
              }
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#000077] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {guardarRespuestasGestiona.isPending ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#000077]/10 px-6 pb-5 pt-6 sm:px-8 sm:pt-8">
            <div className="space-y-1.5">
              <span className="inline-flex items-center rounded-full border border-[#1367FF]/25 bg-[#1367FF]/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#1367FF]">
                ETAPA: GESTIONA
              </span>
              <h1
                data-testid="heading-gestiona-anemia"
                className="font-[Montserrat] text-lg font-bold tracking-tight text-[#000077] sm:text-xl"
              >
                {fichaTitle}
              </h1>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                data-testid="button-editar-respuestas-gestiona"
                disabled={
                  !respuestasGestionaQuery.data ||
                  respuestasGestionaQuery.isFetching ||
                  guardarRespuestasGestiona.isPending
                }
                onClick={() => {
                  if (editandoRespuestas) {
                    cancelarEdicionGestiona();
                  } else {
                    setEditandoRespuestas(true);
                    setEstadoGuardadoGestiona('');
                  }
                }}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#000077]/20 px-3.5 py-2 text-sm font-medium text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF]/[0.05] disabled:cursor-wait disabled:opacity-50"
              >
                {editandoRespuestas ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {editandoRespuestas ? 'Cancelar edición' : 'Editar respuestas'}
                </span>
              </button>
              <div className="rounded-lg border border-[#000077]/10 bg-[#000077]/[0.03] px-3.5 py-2 text-xs text-[#4D4D51] sm:text-sm">
                <p
                  data-testid="text-participante-en-gestion"
                  className="font-semibold text-[#000077]"
                >
                  {nombreParticipante}
                </p>
                <p
                  data-testid="text-edad-participante-en-gestion"
                  className="text-xs text-[#4D4D51]/80"
                >
                  {edad}
                </p>
                <p
                  data-testid="text-telefono-seguimiento"
                  className="mt-1 text-xs text-[#4D4D51]"
                >
                  {etiquetaTelefono}: {telefonoSeguimiento || 'No registrado'}
                </p>
              </div>
            </div>
          </div>

          {respuestasGestionaQuery.isLoading && (
            <p role="status" className="px-6 pt-5 text-sm text-[#4D4D51] sm:px-8">
              Cargando respuestas guardadas…
            </p>
          )}
          {respuestasGestionaQuery.isError && (
            <div className="space-y-2 px-6 pt-5 sm:px-8">
              <p role="alert" className="text-sm font-medium text-[#9B1C1C]">
                No se pudieron cargar las respuestas guardadas.
              </p>
              <button
                type="button"
                onClick={() => void respuestasGestionaQuery.refetch()}
                className="text-sm font-semibold text-[#1367FF] underline underline-offset-2"
              >
                Reintentar
              </button>
            </div>
          )}
          <fieldset
            disabled={!editandoRespuestas || !respuestasGestionaQuery.data}
            className="m-0 min-w-0 space-y-7 border-0 p-6 sm:p-8"
          >
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                1. Nombre del responsable
              </legend>
              <div
                className="relative max-w-2xl"
                ref={responsableDropdownRef}
              >
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#000077]/70"
                  aria-hidden="true"
                />
                <input
                  id="responsable-sisa-gestiona"
                  data-testid="input-responsable-sisa-gestiona"
                  type="text"
                  role="combobox"
                  aria-expanded={responsableMenuOpen}
                  aria-controls="lista-responsables-sisa-gestiona"
                  aria-autocomplete="list"
                  autoComplete="off"
                  placeholder="Buscar responsable..."
                  value={responsableQuery}
                  onFocus={() => setResponsableMenuOpen(true)}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setResponsableQuery(nextValue);
                    setResponsableMenuOpen(true);
                    if (
                      selectedResponsable &&
                      nextValue !==
                        `${selectedResponsable.nombre} ${selectedResponsable.apellido}`
                    ) {
                      setSelectedResponsable(null);
                    }
                  }}
                  className="h-11 w-full rounded-lg border border-[#4D4D51]/25 bg-white pl-10 pr-16 text-sm text-[#000077] placeholder:text-[#4D4D51]/55 transition-colors focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                />
                <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
                  {responsableQuery && (
                    <button
                      type="button"
                      data-testid="button-clear-responsable-sisa-gestiona"
                      onClick={() => {
                        setSelectedResponsable(null);
                        setResponsableQuery('');
                        setResponsableMenuOpen(false);
                      }}
                      aria-label="Limpiar selección"
                      className="cursor-pointer rounded-md p-1 text-[#4D4D51]/70 transition-colors hover:text-[#000077]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="button-toggle-responsables-sisa-gestiona"
                    onClick={() =>
                      setResponsableMenuOpen((previous) => !previous)
                    }
                    aria-label="Desplegar lista de responsables"
                    className="cursor-pointer rounded-md p-1 text-[#4D4D51]/70 transition-colors hover:text-[#000077]"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        responsableMenuOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                {responsableMenuOpen && (
                  <ul
                    id="lista-responsables-sisa-gestiona"
                    role="listbox"
                    className="absolute z-20 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-[#000077]/15 bg-white py-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,119,0.22)]"
                  >
                    {responsablesQuery.isLoading ? (
                      <li className="px-3.5 py-2.5 text-sm text-[#4D4D51]/70">
                        Cargando responsables...
                      </li>
                    ) : responsablesQuery.isError ? (
                      <li
                        className="px-3.5 py-2.5 text-sm text-[#FC7000]"
                        role="alert"
                      >
                        No se pudo cargar la lista de responsables.
                      </li>
                    ) : filteredResponsables.length > 0 ? (
                      filteredResponsables.map((responsable) => {
                        const isSelected =
                          selectedResponsable?.id === responsable.id;
                        return (
                          <li
                            key={responsable.id}
                            role="option"
                            aria-selected={isSelected}
                          >
                            <button
                              type="button"
                              data-testid={`option-responsable-sisa-${responsable.id}`}
                              onClick={() => {
                                setSelectedResponsable(responsable);
                                setResponsableQuery(
                                  `${responsable.nombre} ${responsable.apellido}`,
                                );
                                setResponsableMenuOpen(false);
                              }}
                              className={`flex w-full cursor-pointer flex-col px-3.5 py-2.5 text-left text-sm transition-colors ${
                                isSelected
                                  ? 'bg-[#000077]/8 font-semibold text-[#000077]'
                                  : 'text-[#4D4D51] hover:bg-[#1367FF]/8 hover:text-[#000077]'
                              }`}
                            >
                              <span>
                                {responsable.nombre} {responsable.apellido}
                              </span>
                              <span className="text-xs text-[#4D4D51]/75">
                                {responsable.cargo}
                              </span>
                            </button>
                          </li>
                        );
                      })
                    ) : (
                      <li className="px-3.5 py-2.5 text-sm text-[#4D4D51]/70">
                        No se encontraron coincidencias
                      </li>
                    )}
                  </ul>
                )}
              </div>
            </fieldset>

            <div className="space-y-3">
              <label
                htmlFor="cargo-responsable-sisa-gestiona"
                className="block text-sm font-semibold text-[#000077] sm:text-base"
              >
                2. Cargo del Responsable
              </label>
              <input
                id="cargo-responsable-sisa-gestiona"
                data-testid="input-cargo-responsable-sisa-gestiona"
                type="text"
                readOnly
                value={selectedResponsable?.cargo ?? ''}
                placeholder="Se completa automáticamente"
                className="h-11 w-full max-w-2xl cursor-default rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] px-3.5 text-sm text-[#000077] placeholder:text-[#4D4D51]/50 focus:outline-none"
              />
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                {preguntaContactoLlamada}
              </legend>
              <div className="flex flex-wrap gap-3">
                {[
                  { value: 'si', label: 'Sí' },
                  { value: 'no_contesta', label: 'No contesta' },
                  {
                    value: 'numero_errado_apagado',
                    label: 'Número errado o apagado',
                  },
                  {
                    value: 'no_quiere_continuar',
                    label: 'La persona no quiere continuar',
                  },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                      contactoLlamada === option.value
                        ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                        : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="contacto-llamada-gestiona"
                      value={option.value}
                      checked={contactoLlamada === option.value}
                      data-testid={`radio-contacto-llamada-${option.value}`}
                      onChange={() => {
                        setContactoLlamada(option.value);
                        setSegundoContacto(null);
                        setAsistioEstablecimiento(null);
                        setFaseGestionaCerrada(false);
                        setFaseAcompanaCerrada(false);
                      }}
                      className="accent-[#000077]"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>

            {contactoLlamada === 'si' && (
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                  {preguntaAsistenciaDestino}
                </legend>
                <div className="flex flex-wrap gap-3">
                  {[
                    { value: 'si', label: 'Sí' },
                    { value: 'no', label: 'No' },
                    { value: 'pendiente', label: 'Pendiente' },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                        asistioEstablecimiento === option.value
                          ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                          : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="asistio-establecimiento-gestiona"
                        value={option.value}
                        checked={asistioEstablecimiento === option.value}
                        data-testid={`radio-asistio-establecimiento-${option.value}`}
                        onChange={() => {
                          setAsistioEstablecimiento(option.value);
                          setEstablecimientoDestino('');
                          setResponsableReceptor('');
                          setFechaAtencionDestino('');
                          setRecibioSuplementacion(null);
                          setTipoSuplementacion('');
                          setOtroTipoSuplementacion('');
                          setQuienEntrega('');
                          setOtroQuienEntrega('');
                          setFechaInicioSuplementacion('');
                          setMotivoNoAcudio('');
                          setMotivoCierreGestiona('');
                          setObservacionesGestiona('');
                        }}
                        className="accent-[#000077]"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {asistioEstablecimiento === 'si' && (
              <>
                <div className="space-y-3">
                  <label
                    htmlFor="establecimiento-atencion-gestiona"
                    className="block text-sm font-semibold text-[#000077] sm:text-base"
                  >
                    5. Nombre del establecimiento de salud al que acudió
                  </label>
                  <select
                    id="establecimiento-atencion-gestiona"
                    data-testid="select-establecimiento-atencion"
                    value={establecimientoDestino}
                    onChange={(event) =>
                      setEstablecimientoDestino(event.target.value)
                    }
                    className="h-11 w-full max-w-2xl rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                  >
                    <option value="" disabled>
                      Seleccionar establecimiento...
                    </option>
                    {establecimientos.map((item) => (
                      <option key={item.id} value={item.establecimiento}>
                        {item.establecimiento}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  <label
                    htmlFor="responsable-receptor-gestiona"
                    className="block text-sm font-semibold text-[#000077] sm:text-base"
                  >
                    6. Responsable del establecimiento de salud que recibió el
                    caso: apellidos, nombres y cargo
                  </label>
                  <input
                    id="responsable-receptor-gestiona"
                    data-testid="input-responsable-receptor-gestiona"
                    type="text"
                    value={responsableReceptor}
                    onChange={(event) =>
                      setResponsableReceptor(event.target.value)
                    }
                    placeholder="Apellidos, nombres y cargo"
                    className="h-11 w-full max-w-2xl rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] placeholder:text-[#4D4D51]/50 focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                  />
                </div>

                <div className="space-y-3">
                  <label
                    htmlFor="fecha-atencion-destino-gestiona"
                    className="block text-sm font-semibold text-[#000077] sm:text-base"
                  >
                    7. Fecha de la atención en el establecimiento de destino
                  </label>
                  <input
                    id="fecha-atencion-destino-gestiona"
                    data-testid="input-fecha-atencion-destino"
                    type="date"
                    value={fechaAtencionDestino}
                    onChange={(event) =>
                      setFechaAtencionDestino(event.target.value)
                    }
                    className="h-11 w-full max-w-2xl rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                  />
                </div>

                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                    8. ¿Recibió suplementación con hierro?
                  </legend>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { value: 'si', label: 'Sí' },
                      { value: 'no', label: 'No' },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                          recibioSuplementacion === option.value
                            ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                            : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="recibio-suplementacion-gestiona"
                          value={option.value}
                          checked={recibioSuplementacion === option.value}
                          data-testid={`radio-recibio-suplementacion-${option.value}`}
                          onChange={() => {
                            setRecibioSuplementacion(option.value);
                            setTipoSuplementacion('');
                            setOtroTipoSuplementacion('');
                            setQuienEntrega('');
                            setOtroQuienEntrega('');
                            setFechaInicioSuplementacion('');
                            setMotivoCierreGestiona('');
                            setObservacionesGestiona('');
                          }}
                          className="accent-[#000077]"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            {asistioEstablecimiento === 'si' &&
              recibioSuplementacion === 'si' && (
                <>
                  <fieldset className="space-y-3">
                    <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                      9. Tipo de suplementación *
                    </legend>
                    <div className="flex flex-col gap-3">
                      {[
                        {
                          value: 'sulfato_ferroso_tableta',
                          label: 'Sulfato ferroso (tableta)',
                        },
                        {
                          value: 'complejo_polimaltosado_tableta',
                          label: 'Complejo polimaltosado férrico (tableta)',
                        },
                        {
                          value: 'sulfato_ferroso_acido_folico',
                          label: 'Sulfato ferroso con ácido fólico (tableta)',
                        },
                        { value: 'otro', label: 'Otro' },
                      ].map((option) => (
                        <label
                          key={option.value}
                          className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]"
                        >
                          <input
                            type="radio"
                            name="tipo-suplementacion-gestiona"
                            value={option.value}
                            checked={tipoSuplementacion === option.value}
                            data-testid={`radio-tipo-suplementacion-${option.value}`}
                            onChange={() => {
                              setTipoSuplementacion(option.value);
                              if (option.value !== 'otro') {
                                setOtroTipoSuplementacion('');
                              }
                            }}
                            className="accent-[#000077]"
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>
                    {tipoSuplementacion === 'otro' && (
                      <label
                        htmlFor="otro-tipo-suplementacion-gestiona"
                        className="block max-w-2xl space-y-1.5 text-sm font-semibold text-[#000077]"
                      >
                        Especifique otro tipo
                        <input
                          id="otro-tipo-suplementacion-gestiona"
                          data-testid="input-otro-tipo-suplementacion"
                          type="text"
                          value={otroTipoSuplementacion}
                          onChange={(event) =>
                            setOtroTipoSuplementacion(event.target.value)
                          }
                          required
                          className="h-11 w-full rounded-lg border border-[#4D4D51]/25 px-3.5 font-normal text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                        />
                      </label>
                    )}
                  </fieldset>

                  <fieldset className="space-y-3">
                    <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                      10. ¿Quién le entrega la suplementación? *
                    </legend>
                    <div className="flex flex-wrap gap-3">
                      {[
                        {
                          value: 'establecimiento',
                          label: 'Establecimiento de salud',
                        },
                        { value: 'sisa', label: 'SISA' },
                        { value: 'otro', label: 'Otro' },
                      ].map((option) => (
                        <label
                          key={option.value}
                          className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                            quienEntrega === option.value
                              ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                              : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="quien-entrega-suplementacion-gestiona"
                            value={option.value}
                            checked={quienEntrega === option.value}
                            data-testid={`radio-quien-entrega-${option.value}`}
                            onChange={() => {
                              setQuienEntrega(option.value);
                              if (option.value !== 'otro') {
                                setOtroQuienEntrega('');
                              }
                            }}
                            className="accent-[#000077]"
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>
                    {quienEntrega === 'otro' && (
                      <label
                        htmlFor="otro-quien-entrega-gestiona"
                        className="block max-w-2xl space-y-1.5 text-sm font-semibold text-[#000077]"
                      >
                        Especifique quién entrega
                        <input
                          id="otro-quien-entrega-gestiona"
                          data-testid="input-otro-quien-entrega"
                          type="text"
                          value={otroQuienEntrega}
                          onChange={(event) =>
                            setOtroQuienEntrega(event.target.value)
                          }
                          required
                          className="h-11 w-full rounded-lg border border-[#4D4D51]/25 px-3.5 font-normal text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                        />
                      </label>
                    )}
                  </fieldset>

                  <div className="space-y-3">
                    <label
                      htmlFor="fecha-inicio-suplementacion-gestiona"
                      className="block text-sm font-semibold text-[#000077] sm:text-base"
                    >
                      11. Fecha de inicio de la suplementación
                    </label>
                    <input
                      id="fecha-inicio-suplementacion-gestiona"
                      data-testid="input-fecha-inicio-suplementacion"
                      type="date"
                      value={fechaInicioSuplementacion}
                      onChange={(event) =>
                        setFechaInicioSuplementacion(event.target.value)
                      }
                      className="h-11 w-full max-w-2xl rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                    />
                  </div>
                </>
              )}

            {asistioEstablecimiento === 'si' &&
              recibioSuplementacion === 'no' && (
                <p
                  data-testid="status-continue-question-13"
                  role="status"
                  className="rounded-lg border border-[#1367FF]/20 bg-[#1367FF]/[0.04] px-4 py-3 text-sm text-[#000077]"
                >
                  Continúa en la pregunta 13.
                </p>
              )}

            {asistioEstablecimiento === 'no' && (
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                  {preguntaMotivoNoAcudio}
                </legend>
                <div className="flex flex-col gap-3">
                  {[
                    {
                      value: 'sin_tiempo_transporte',
                      label: 'No tiene tiempo o transporte',
                    },
                    { value: 'no_cree_necesario', label: 'No cree necesario' },
                    {
                      value: 'acudio_otro_establecimiento',
                      label: 'Acudió a otro establecimiento',
                    },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]"
                    >
                      <input
                        type="radio"
                        name="motivo-no-acudio-gestiona"
                        value={option.value}
                        checked={motivoNoAcudio === option.value}
                        data-testid={`radio-motivo-no-acudio-${option.value}`}
                        onChange={() => {
                          setMotivoNoAcudio(option.value);
                          setMotivoCierreGestiona('');
                          setObservacionesGestiona('');
                        }}
                        className="accent-[#000077]"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {asistioEstablecimiento === 'pendiente' && (
              <p
                data-testid="status-gestiona-asistencia-pendiente"
                role="status"
                className="rounded-lg border border-[#FC7000]/30 bg-[#FC7000]/[0.06] px-4 py-3 text-sm font-semibold text-[#000077]"
              >
                Caso en estado pendiente
              </p>
            )}

            {puedeMostrarMotivoCierre && (
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                  13. Motivo de cierre de la fase Gestiona
                </legend>
                <div className="flex flex-col gap-3">
                  {[
                    {
                      value: 'atendido_tratamiento',
                      label: 'Atendido y en tratamiento',
                    },
                    {
                      value: 'rechazo_seguimiento',
                      label: 'Rechazó el seguimiento',
                    },
                    {
                      value: 'sin_anemia_confirmada',
                      label: 'Sin anemia confirmada',
                    },
                    { value: 'otro', label: 'Otro' },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]"
                    >
                      <input
                        type="radio"
                        name="motivo-cierre-gestiona"
                        value={option.value}
                        checked={motivoCierreGestiona === option.value}
                        data-testid={`radio-motivo-cierre-${option.value}`}
                        onChange={() => {
                          setMotivoCierreGestiona(option.value);
                          setObservacionesGestiona('');
                          setFaseGestionaCerrada(false);
                        }}
                        className="accent-[#000077]"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {motivoCierreGestiona !== '' &&
              motivoCierreGestiona !== 'atendido_tratamiento' && (
                <p
                  data-testid="status-gestiona-fase-cerrada"
                  role="status"
                  className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
                >
                  Se cierra la fase Gestiona
                </p>
              )}

            {motivoCierreGestiona !== '' && (
              <div className="space-y-3">
                <label
                  htmlFor="observaciones-gestiona"
                  className="block text-sm font-semibold text-[#000077] sm:text-base"
                >
                  14. Observaciones
                </label>
                <textarea
                  id="observaciones-gestiona"
                  data-testid="textarea-observaciones-gestiona"
                  value={observacionesGestiona}
                  onChange={(event) =>
                    setObservacionesGestiona(event.target.value)
                  }
                  rows={4}
                  className="w-full resize-y rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 py-3 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                />
              </div>
            )}

            {motivoCierreGestiona !== '' &&
              motivoCierreGestiona !== 'atendido_tratamiento' && (
                <>
                  <button
                    type="button"
                    data-testid="button-close-gestiona-phase"
                    disabled={faseGestionaCerrada}
                    onClick={() => setFaseGestionaCerrada(true)}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#000077] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-default disabled:opacity-60"
                  >
                    Cierre de Fase Gestiona
                  </button>
                  {faseGestionaCerrada && (
                    <p
                      data-testid="status-gestiona-phase-closed"
                      role="status"
                      className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
                    >
                      Fase Gestiona cerrada
                    </p>
                  )}
                </>
              )}

            {motivoCierreGestiona === 'atendido_tratamiento' && (
              <button
                type="button"
                data-testid="button-open-acompana-anemia"
                onClick={onContinueAcompanaAnemia}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#000077] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF]"
              >
                Continuar a Fase Acompaña
              </button>
            )}

            {(contactoLlamada === 'no_contesta' ||
              contactoLlamada === 'numero_errado_apagado') && (
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                  ¿Se le intentó contactar por segunda vez sin éxito?
                </legend>
                <div className="flex flex-wrap gap-3">
                  {[
                    { value: 'si', label: 'Sí' },
                    { value: 'no', label: 'No' },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                        segundoContacto === option.value
                          ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                          : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="segundo-contacto-gestiona"
                        value={option.value}
                        checked={segundoContacto === option.value}
                        data-testid={`radio-segundo-contacto-${option.value}`}
                        onChange={() => {
                          setSegundoContacto(option.value);
                          setFaseAcompanaCerrada(false);
                        }}
                        className="accent-[#000077]"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {contactoLlamada === 'no_quiere_continuar' && (
              <p
                data-testid="status-gestiona-caso-cerrado"
                role="status"
                className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
              >
                Se cierra la fase Gestiona
              </p>
            )}

            {segundoContacto === 'si' && (
              <p
                data-testid="status-acompana-caso-cerrado"
                role="status"
                className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
              >
                Se cierra la fase Acompaña
              </p>
            )}

            {contactoLlamada === 'no_quiere_continuar' && (
              <>
                <button
                  type="button"
                  data-testid="button-close-gestiona-after-question-3"
                  disabled={faseGestionaCerrada}
                  onClick={() => setFaseGestionaCerrada(true)}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#000077] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-default disabled:opacity-60"
                >
                  Cierre de Fase Gestiona
                </button>
                {faseGestionaCerrada && (
                  <p
                    data-testid="status-gestiona-closed-after-question-3"
                    role="status"
                    className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
                  >
                    Fase Gestiona cerrada
                  </p>
                )}
              </>
            )}

            {segundoContacto === 'si' && (
              <>
                <button
                  type="button"
                  data-testid="button-close-acompana-after-second-contact"
                  disabled={faseAcompanaCerrada}
                  onClick={() => setFaseAcompanaCerrada(true)}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#000077] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-default disabled:opacity-60"
                >
                  Cierre Acompaña
                </button>
                {faseAcompanaCerrada && (
                  <p
                    data-testid="status-acompana-closed-from-gestiona"
                    role="status"
                    className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
                  >
                    Fase Acompaña cerrada
                  </p>
                )}
              </>
            )}

            {segundoContacto === 'no' && (
              <p
                data-testid="status-gestiona-caso-pendiente"
                role="status"
                className="rounded-lg border border-[#FC7000]/30 bg-[#FC7000]/[0.06] px-4 py-3 text-sm font-semibold text-[#000077]"
              >
                Caso en estado pendiente
              </p>
            )}
          </fieldset>
          {errorGuardadoGestiona && (
            <p role="alert" className="px-6 pb-2 text-sm font-medium text-[#9B1C1C] sm:px-8">
              {errorGuardadoGestiona}
            </p>
          )}
          {estadoGuardadoGestiona && (
            <p role="status" className="px-6 pb-2 text-sm font-medium text-[#000077] sm:px-8">
              {estadoGuardadoGestiona}
            </p>
          )}
          {editandoRespuestas && (
            <div className="flex flex-wrap justify-end gap-2 px-6 pb-6 sm:px-8">
              <button
                type="button"
                onClick={cancelarEdicionGestiona}
                disabled={guardarRespuestasGestiona.isPending}
                className="min-h-10 rounded-lg px-4 text-sm font-semibold text-[#4D4D51] transition-colors hover:bg-[#000077]/5 disabled:opacity-50"
              >
                Cancelar
              </button>
            </div>
          )}
        </form>
      </section>
    );
  }

  if (currentSubItem) {
    const SubIcon = currentSubItem.icon;
    return (
      <section
        aria-label={currentSubItem.label}
        className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
      >
        <div className="pb-4 border-b border-[#000077]/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SubIcon className="w-5 h-5 text-[#FC7000] shrink-0" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
              {currentSubItem.label}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onSelectSubSection(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Gestiona</span>
          </button>
        </div>
        <div className="flex-1">
          {currentSubItem.id === 'anemia' && (
            <GestionaAnemiaLookup
              onManageCase={seleccionarCaso}
              participantes={participantes}
              apoderados={apoderados}
            />
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Gestiona"
      className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
    >
      <div className="pb-4 border-b border-[#000077]/10 flex items-center gap-3">
        <ClipboardList className="w-5 h-5 text-[#FC7000] shrink-0" />
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
          Gestiona
        </h1>
      </div>

      {/* Centered 4-button grid */}
      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-6">
          {GESTIONA_BUTTONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSubSection(item.id)}
                className="group relative flex flex-col items-center justify-center gap-4 px-6 py-9 rounded-2xl bg-white border border-[#1367FF]/35 shadow-[0_6px_24px_-12px_rgba(19,103,255,0.24)] hover:border-[#000077] hover:shadow-[0_12px_32px_-12px_rgba(0,0,119,0.22)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer text-center overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#1367FF] via-[#1367FF] to-[#000077] group-hover:from-[#000077] group-hover:via-[#1367FF] group-hover:to-[#FC7000] transition-all"
                />
                <div className="w-12 h-12 rounded-xl bg-[#1367FF]/14 border border-[#1367FF]/30 group-hover:bg-[#000077] group-hover:border-[#000077] flex items-center justify-center transition-colors">
                  <Icon className="w-6 h-6 text-[#000077] group-hover:text-white transition-colors" />
                </div>
                <span className="font-[Montserrat] text-sm sm:text-base font-semibold text-[#000077] group-hover:text-[#1367FF] transition-colors leading-snug">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
