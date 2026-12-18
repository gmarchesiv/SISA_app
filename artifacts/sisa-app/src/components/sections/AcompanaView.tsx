import { useEffect, useRef, useState, type ComponentType } from 'react';
import {
  useListResponsables,
  type Caso,
  type Responsable,
} from '@workspace/api-client-react';
import {
  ArrowLeft,
  ChevronDown,
  Droplet,
  HeartHandshake,
  HeartPulse,
  Pencil,
  Search,
  Stethoscope,
  Thermometer,
  X,
} from 'lucide-react';
import GestionaAnemiaLookup from '@/components/sections/GestionaAnemiaLookup';
import AcompanaCondicionesHogar from '@/components/sections/AcompanaCondicionesHogar';
import AcompanaTriajeVisita from '@/components/sections/AcompanaTriajeVisita';
import AcompanaSuplementacionAdherencia from '@/components/sections/AcompanaSuplementacionAdherencia';
import AcompanaTratamientoAntiparasitario from '@/components/sections/AcompanaTratamientoAntiparasitario';
import AcompanaAlimentacionHigiene from '@/components/sections/AcompanaAlimentacionHigiene';
import AcompanaSituacionHogar from '@/components/sections/AcompanaSituacionHogar';
import AcompanaAccionesSeguimiento from '@/components/sections/AcompanaAccionesSeguimiento';
import AcompanaCierrePlan from '@/components/sections/AcompanaCierrePlan';
import AcompanaSavedAnswersEditor from '@/components/sections/AcompanaSavedAnswersEditor';
import { usePadronRecords } from '@/components/sections/usePadronRecords';

export type AcompanaSubSectionId =
  | 'anemia'
  | 'dengue'
  | 'tuberculosis'
  | 'diabetes_hipertension';

interface AcompanaButtonItem {
  id: AcompanaSubSectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const ACOMPANA_BUTTONS: AcompanaButtonItem[] = [
  { id: 'anemia', label: 'Anemia', icon: Droplet },
  { id: 'dengue', label: 'Dengue', icon: Thermometer },
  { id: 'tuberculosis', label: 'Tuberculosis', icon: Stethoscope },
  {
    id: 'diabetes_hipertension',
    label: 'Diabetes e Hipertensión',
    icon: HeartPulse,
  },
];

function getDateInLima(timestamp: string): string | null {
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return null;

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(parsed);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  if (!values.year || !values.month || !values.day) return null;
  return `${values.year}-${values.month}-${values.day}`;
}

function dateOnlyToUtcMilliseconds(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const timestamp = Date.UTC(year, month - 1, day);
  const parsed = new Date(timestamp);
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }
  return timestamp;
}

function getElapsedDays(registrationDate: string, visitDate: string): number | null {
  const registration = dateOnlyToUtcMilliseconds(registrationDate);
  const visit = dateOnlyToUtcMilliseconds(visitDate);
  if (registration === null || visit === null) return null;
  return Math.round((visit - registration) / 86_400_000);
}

function getTrimester(weeks: number): string {
  if (weeks <= 12) return 'primer';
  if (weeks <= 24) return 'segundo';
  return 'tercer';
}

interface AcompanaViewProps {
  activeSubSection: AcompanaSubSectionId | null;
  onSelectSubSection: (id: AcompanaSubSectionId | null) => void;
}

export default function AcompanaView({
  activeSubSection,
  onSelectSubSection,
}: AcompanaViewProps) {
  const { participantes, apoderados } = usePadronRecords();
  const responsablesQuery = useListResponsables();
  const [casoEnAcompana, setCasoEnAcompana] = useState<Caso | null>(null);
  const [responsableQuery, setResponsableQuery] = useState('');
  const [responsableMenuOpen, setResponsableMenuOpen] = useState(false);
  const [selectedResponsable, setSelectedResponsable] =
    useState<Responsable | null>(null);
  const [contactoAcompana, setContactoAcompana] = useState<string | null>(null);
  const [segundoIntentoAcompana, setSegundoIntentoAcompana] = useState<
    string | null
  >(null);
  const [planAcompanamiento, setPlanAcompanamiento] = useState<string | null>(
    null,
  );
  const [numeroVisita, setNumeroVisita] = useState<number | null>(null);
  const [fechasVisita, setFechasVisita] = useState<Record<number, string>>({});
  const [faseAcompanaCerrada, setFaseAcompanaCerrada] = useState(false);
  const [editarRespuestasAbierto, setEditarRespuestasAbierto] = useState(false);
  const responsableDropdownRef = useRef<HTMLDivElement>(null);
  const currentSubItem =
    ACOMPANA_BUTTONS.find((item) => item.id === activeSubSection) ?? null;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        responsableDropdownRef.current &&
        !responsableDropdownRef.current.contains(event.target as Node)
      ) {
        setResponsableMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const responsables = responsablesQuery.data ?? [];
  const filteredResponsables = responsables.filter((responsable) =>
    `${responsable.nombre} ${responsable.apellido}`
      .toLowerCase()
      .includes(responsableQuery.trim().toLowerCase()),
  );

  function selectResponsable(responsable: Responsable) {
    setSelectedResponsable(responsable);
    setResponsableQuery(`${responsable.nombre} ${responsable.apellido}`);
    setResponsableMenuOpen(false);
  }

  function clearResponsable() {
    setSelectedResponsable(null);
    setResponsableQuery('');
    setResponsableMenuOpen(false);
  }

  function volverACasos() {
    setCasoEnAcompana(null);
    setEditarRespuestasAbierto(false);
    clearResponsable();
    setContactoAcompana(null);
    setSegundoIntentoAcompana(null);
    setPlanAcompanamiento(null);
    setNumeroVisita(null);
    setFechasVisita({});
    setFaseAcompanaCerrada(false);
  }

  if (activeSubSection === 'anemia' && casoEnAcompana) {
    const participantName = `${casoEnAcompana.apellidosParticipante}, ${casoEnAcompana.nombresParticipante}`;
    const esMenor = !casoEnAcompana.esGestante;
    const esAdolescente =
      !casoEnAcompana.esGestante &&
      casoEnAcompana.edad >= 12 &&
      casoEnAcompana.edad <= 17;
    const esMenorUnAno =
      !casoEnAcompana.esGestante && casoEnAcompana.edad < 1;
    const esNinoUnoDos =
      !casoEnAcompana.esGestante &&
      casoEnAcompana.edad >= 1 &&
      casoEnAcompana.edad <= 2;
    const esNinoTresCuatro =
      !casoEnAcompana.esGestante &&
      casoEnAcompana.edad >= 3 &&
      casoEnAcompana.edad <= 4;
    const esNinoCincoAOnce =
      !casoEnAcompana.esGestante &&
      casoEnAcompana.edad >= 5 &&
      casoEnAcompana.edad <= 11;
    const esFichaNinosPequenos =
      esMenorUnAno ||
      esNinoUnoDos ||
      esNinoTresCuatro ||
      esNinoCincoAOnce;
    const usaFormularioNinosMayoresDeUnAno =
      esNinoUnoDos || esNinoTresCuatro || esNinoCincoAOnce;
    const omitirAsteriscosPreguntas =
      esAdolescente || esFichaNinosPequenos || casoEnAcompana.esGestante;
    const usaEstructuraAdolescentes = esAdolescente || esFichaNinosPequenos;
    const ajusteNumeroPreguntas = esFichaNinosPequenos ? 1 : 0;
    const numeroAdicionalBase = usaEstructuraAdolescentes
      ? 2
      : esMenor
        ? 1
        : 0;
    const numeroAdicional = numeroAdicionalBase + ajusteNumeroPreguntas;
    const numeroAdicionalCierre =
      (usaEstructuraAdolescentes ? 3 : numeroAdicionalBase) +
      ajusteNumeroPreguntas;
    const numeroAdicionalSuplementacion =
      (usaEstructuraAdolescentes ? 0 : esMenor ? 1 : 0) +
      ajusteNumeroPreguntas;
    const esUltimaVisitaAcompana =
      (planAcompanamiento === '6_meses' && numeroVisita === 6) ||
      (planAcompanamiento === '12_meses' && numeroVisita === 12);
    const mostrarDetallesCierre =
      esUltimaVisitaAcompana ||
      contactoAcompana === 'no_quiere_continuar';
    const sexoParticipante = participantes.find(
      (participante) => participante.dni === casoEnAcompana.dniParticipante,
    )?.sexo;
    const fichaTitle = casoEnAcompana.esGestante
      ? 'Ficha Acompaña Anemia - Gestantes'
      : esMenorUnAno
        ? 'Ficha Acompaña Anemia - Menores de 1 año'
        : esNinoUnoDos
          ? 'Ficha Acompaña Anemia - Niños de 1 y 2 años'
          : esNinoTresCuatro
            ? 'Ficha Acompaña Anemia - Niños de 3 y 4 años'
            : esNinoCincoAOnce
              ? 'Ficha Acompaña Anemia - Niños de 5 a 11 años'
              : esAdolescente
                ? 'Ficha Acompaña Anemia - Adolescentes'
                : 'Ficha Acompaña Anemia - Menores de Edad';
    const fechaVisitaActual =
      numeroVisita === null ? '' : (fechasVisita[numeroVisita] ?? '');
    let avisoSemanasGestacion = '';
    let mensajeSemanasGestacion = '';

    if (casoEnAcompana.esGestante && numeroVisita !== null && fechaVisitaActual) {
      if (casoEnAcompana.semanasGestacionDetecta === null) {
        avisoSemanasGestacion =
          'No hay semanas de gestación guardadas en la ficha Detecta. Complete la pregunta 1 en Detecta para calcular este dato.';
      } else if (casoEnAcompana.createdAt === null) {
        avisoSemanasGestacion =
          'No hay una fecha de registro de Detecta guardada para calcular las semanas actuales.';
      } else {
        const fechaRegistro = getDateInLima(casoEnAcompana.createdAt);
        const diasTranscurridos = fechaRegistro
          ? getElapsedDays(fechaRegistro, fechaVisitaActual)
          : null;
        if (diasTranscurridos === null) {
          avisoSemanasGestacion =
            'No se pudo calcular el tiempo transcurrido entre el registro y la visita.';
        } else if (diasTranscurridos < 0) {
          avisoSemanasGestacion =
            'La fecha de la visita no puede ser anterior a la fecha de registro en Detecta.';
        } else {
          const semanasActuales =
            casoEnAcompana.semanasGestacionDetecta +
            Math.round(diasTranscurridos / 7);
          mensajeSemanasGestacion = `La gestante tiene ${semanasActuales} ${
            semanasActuales === 1 ? 'semana' : 'semanas'
          } de embarazo y está en el ${getTrimester(semanasActuales)} trimestre.`;
        }
      }
    }

    return (
      <section
        aria-label="Ficha Acompaña Anemia"
        className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
      >
        <div className="pb-4 border-b border-[#000077]/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Droplet className="w-5 h-5 text-[#FC7000] shrink-0" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
              {fichaTitle}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="button-editar-respuestas-acompana"
              onClick={() => setEditarRespuestasAbierto(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#000077]/20 px-3.5 py-2 text-sm font-medium text-[#000077] transition-colors hover:border-[#1367FF] hover:bg-[#1367FF]/[0.05]"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Editar respuestas</span>
            </button>
            <button
              type="button"
              onClick={volverACasos}
              className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-[#000077] transition-colors hover:bg-[#000077]/6"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Volver a casos</span>
            </button>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-[#000077]/14 bg-white shadow-[0_8px_30px_-14px_rgba(0,0,119,0.12)]">
          <div
            className="h-1.5 w-full bg-gradient-to-r from-white via-[#06CCCC] to-[#000077]"
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#000077]/10 px-6 py-5 sm:px-8">
            <div>
              <p className="font-semibold text-[#000077]">{participantName}</p>
              <p className="mt-1 text-sm text-[#4D4D51]">
                {casoEnAcompana.edad}{' '}
                {casoEnAcompana.edad === 1 ? 'año' : 'años'}
              </p>
            </div>
            <p className="font-mono text-sm font-bold text-[#000077]">
              {casoEnAcompana.numeroCaso}
            </p>
          </div>
          <div className="space-y-7 p-6 sm:p-8">
            <section aria-labelledby="acompana-datos-visita">
              <div className="mb-5 flex items-center gap-2.5 border-b border-[#000077]/12 pb-2.5">
                <span
                  className="h-5 w-1 shrink-0 rounded-full bg-[#FC7000]"
                  aria-hidden="true"
                />
                <h2
                  id="acompana-datos-visita"
                  className="font-[Montserrat] text-sm font-bold tracking-wider text-[#000077] sm:text-base"
                >
                  DATOS DE LA VISITA
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                    1. Nombre del responsable
                  </legend>
                  <div className="relative" ref={responsableDropdownRef}>
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#000077]/70"
                      aria-hidden="true"
                    />
                    <input
                      id="responsable-sisa-acompana"
                      data-testid="input-responsable-sisa-acompana"
                      type="text"
                      role="combobox"
                      aria-expanded={responsableMenuOpen}
                      aria-controls="lista-responsables-sisa-acompana"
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
                          data-testid="button-clear-responsable-sisa-acompana"
                          onClick={clearResponsable}
                          aria-label="Limpiar selección"
                          className="cursor-pointer rounded-md p-1 text-[#4D4D51]/70 transition-colors hover:text-[#000077]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        data-testid="button-toggle-responsables-sisa-acompana"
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
                        id="lista-responsables-sisa-acompana"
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
                                  data-testid={`option-responsable-sisa-acompana-${responsable.id}`}
                                  onClick={() => selectResponsable(responsable)}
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
                    htmlFor="cargo-responsable-sisa-acompana"
                    className="block text-sm font-semibold text-[#000077] sm:text-base"
                  >
                    2. Cargo del Responsable
                  </label>
                  <input
                    id="cargo-responsable-sisa-acompana"
                    data-testid="input-cargo-responsable-sisa-acompana"
                    type="text"
                    readOnly
                    value={selectedResponsable?.cargo ?? ''}
                    placeholder="Se completa automáticamente"
                    className="h-11 w-full cursor-default rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] px-3.5 text-sm text-[#000077] placeholder:text-[#4D4D51]/50 focus:outline-none"
                  />
                </div>
              </div>

              <fieldset className="mt-7 space-y-3">
                <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                  3. ¿Se logró el contacto?{omitirAsteriscosPreguntas ? '' : ' *'}
                </legend>
                <div className="flex flex-col gap-3">
                  {[
                    { value: 'si', label: 'Sí' },
                    {
                      value: 'no_encontrado',
                      label: 'No se encontró a nadie en el domicilio',
                    },
                    { value: 'no_contesta', label: 'No contesta' },
                    {
                      value: 'no_quiere_continuar',
                      label: 'La persona no quiere continuar',
                    },
                    {
                      value: 'numero_errado_apagado',
                      label: 'Número errado o apagado',
                    },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#4D4D51]"
                    >
                      <input
                        type="radio"
                        name="contacto-acompana"
                        value={option.value}
                        checked={contactoAcompana === option.value}
                        data-testid={`radio-contacto-acompana-${option.value}`}
                        onChange={() => {
                          setContactoAcompana(option.value);
                          setSegundoIntentoAcompana(null);
                          setPlanAcompanamiento(null);
                          setNumeroVisita(null);
                          setFaseAcompanaCerrada(false);
                        }}
                        className="accent-[#000077]"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {contactoAcompana !== null &&
                contactoAcompana !== 'si' &&
                contactoAcompana !== 'no_quiere_continuar' && (
                  <fieldset className="mt-6 space-y-3">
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
                            segundoIntentoAcompana === option.value
                              ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                              : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="segundo-intento-acompana"
                            value={option.value}
                            checked={segundoIntentoAcompana === option.value}
                            data-testid={`radio-segundo-intento-acompana-${option.value}`}
                            onChange={() => {
                              setSegundoIntentoAcompana(option.value);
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

              {(contactoAcompana === 'no_quiere_continuar' ||
                (contactoAcompana !== null &&
                  contactoAcompana !== 'si' &&
                  segundoIntentoAcompana === 'si')) && (
                <div className="mt-6 space-y-3">
                  <p
                    data-testid="status-acompana-fase-cerrada"
                    role="status"
                    className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
                  >
                    Se cierra la fase Acompaña
                  </p>
                  <button
                    type="button"
                    data-testid="button-close-acompana-phase"
                    disabled={faseAcompanaCerrada}
                    onClick={() => setFaseAcompanaCerrada(true)}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#000077] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1367FF] disabled:cursor-default disabled:opacity-60"
                  >
                    Cierre Acompaña
                  </button>
                  {faseAcompanaCerrada && (
                    <p
                      data-testid="status-acompana-closed"
                      role="status"
                      className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
                    >
                      Fase Acompaña cerrada
                    </p>
                  )}
                </div>
              )}

              {segundoIntentoAcompana === 'no' && (
                <p
                  data-testid="status-acompana-caso-pendiente"
                  role="status"
                  className="mt-6 rounded-lg border border-[#FC7000]/30 bg-[#FC7000]/[0.06] px-4 py-3 text-sm font-semibold text-[#000077]"
                >
                  Caso en estado pendiente
                </p>
              )}

              {contactoAcompana === 'si' && (
                <fieldset className="mt-7 space-y-3">
                  <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                    4. Plan de acompañamiento
                  </legend>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { value: '6_meses', label: '6 meses' },
                      { value: '12_meses', label: '12 meses' },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                          planAcompanamiento === option.value
                            ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                            : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="plan-acompanamiento"
                          value={option.value}
                          checked={planAcompanamiento === option.value}
                          data-testid={`radio-plan-acompanamiento-${option.value}`}
                          onChange={() => {
                            setPlanAcompanamiento(option.value);
                            setNumeroVisita(null);
                          }}
                          className="accent-[#000077]"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {planAcompanamiento !== null && (
                <fieldset className="mt-7 space-y-3">
                  <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                    5. Número de visita
                  </legend>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                    {Array.from(
                      {
                        length:
                          planAcompanamiento === '6_meses' ? 6 : 12,
                      },
                      (_, index) => index + 1,
                    ).map((visita) => (
                      <label
                        key={visita}
                        className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                          numeroVisita === visita
                            ? 'border-[#1367FF] bg-[#1367FF]/[0.06] text-[#000077]'
                            : 'border-[#4D4D51]/20 text-[#4D4D51] hover:border-[#1367FF]/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="numero-visita-acompana"
                          value={visita}
                          checked={numeroVisita === visita}
                          data-testid={`radio-numero-visita-acompana-${visita}`}
                          onChange={() => setNumeroVisita(visita)}
                          className="accent-[#000077]"
                        />
                        {visita}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {numeroVisita !== null && (
                <div className="mt-6 space-y-2">
                  <label
                    htmlFor={`fecha-visita-acompana-${numeroVisita}`}
                    className="block text-sm font-semibold text-[#000077] sm:text-base"
                  >
                    Fecha de la visita
                  </label>
                  <input
                    id={`fecha-visita-acompana-${numeroVisita}`}
                    data-testid={`input-fecha-visita-acompana-${numeroVisita}`}
                    type="date"
                    value={fechasVisita[numeroVisita] ?? ''}
                    onChange={(event) =>
                      setFechasVisita((current) => ({
                        ...current,
                        [numeroVisita]: event.target.value,
                      }))
                    }
                    className="h-11 w-full max-w-xs rounded-lg border border-[#4D4D51]/25 bg-white px-3.5 text-sm text-[#000077] focus:border-[#1367FF] focus:outline-none focus:ring-2 focus:ring-[#1367FF]/20"
                  />
                  {mensajeSemanasGestacion && (
                    <p
                      data-testid={`status-semanas-gestacion-acompana-${numeroVisita}`}
                      role="status"
                      className="max-w-2xl rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-medium text-[#000077]"
                    >
                      {mensajeSemanasGestacion}
                    </p>
                  )}
                  {avisoSemanasGestacion && (
                    <p
                      data-testid={`warning-semanas-gestacion-acompana-${numeroVisita}`}
                      role="alert"
                      className="max-w-2xl rounded-lg border border-[#FC7000]/25 bg-[#FC7000]/[0.06] px-4 py-3 text-sm text-[#FC7000]"
                    >
                      {avisoSemanasGestacion}
                    </p>
                  )}
                </div>
              )}

              {numeroVisita !== null && (
                <>
                  <AcompanaTriajeVisita
                    key={numeroVisita}
                    visita={numeroVisita}
                    esMenor={esMenor}
                    esAdolescente={usaEstructuraAdolescentes}
                    esGestante={casoEnAcompana.esGestante}
                    esFichaNinosPequenos={esFichaNinosPequenos}
                    omitirAsteriscos={omitirAsteriscosPreguntas}
                    sexoParticipante={sexoParticipante}
                  />
                  <AcompanaSuplementacionAdherencia
                    key={`suplementacion-${numeroVisita}`}
                    visita={numeroVisita}
                    esMenor={esMenor}
                    esFichaNinosPequenos={esFichaNinosPequenos}
                    omitirAsteriscos={omitirAsteriscosPreguntas}
                    numeroAdicional={numeroAdicionalSuplementacion}
                  />
                  {usaEstructuraAdolescentes && (
                    <AcompanaTratamientoAntiparasitario
                      key={`${casoEnAcompana.numeroCaso}-tratamiento-antiparasitario-${numeroVisita}`}
                      numeroCaso={casoEnAcompana.numeroCaso}
                      visita={numeroVisita}
                      numeroAdicional={esFichaNinosPequenos ? 1 : 0}
                      esFichaNinosPequenos={esFichaNinosPequenos}
                      omitirAsteriscos={omitirAsteriscosPreguntas}
                    />
                  )}
                  <AcompanaAlimentacionHigiene
                    key={`alimentacion-higiene-${numeroVisita}`}
                    visita={numeroVisita}
                    esMenor={esMenor}
                    esFichaNinosPequenos={esFichaNinosPequenos}
                    omitirAsteriscos={omitirAsteriscosPreguntas}
                    esNinoMayorDeUnAno={usaFormularioNinosMayoresDeUnAno}
                    numeroAdicional={numeroAdicional}
                  />
                  <AcompanaSituacionHogar
                    key={`situacion-hogar-${numeroVisita}`}
                    visita={numeroVisita}
                    esMenor={esMenor}
                    esAdolescente={usaEstructuraAdolescentes}
                    esGestante={casoEnAcompana.esGestante}
                    numeroAdicional={numeroAdicional}
                  />
                  <AcompanaAccionesSeguimiento
                    key={`acciones-seguimiento-${numeroVisita}`}
                    visita={numeroVisita}
                    esMenor={esMenor}
                    esMenorUnAno={esMenorUnAno}
                    esNinoUnoDos={esNinoUnoDos}
                    esNinoTresCuatro={esNinoTresCuatro}
                    esNinoCincoAOnce={esNinoCincoAOnce}
                    esAdolescente={usaEstructuraAdolescentes}
                    esGestante={casoEnAcompana.esGestante}
                    numeroAdicional={numeroAdicional}
                    esUltimaVisita={esUltimaVisitaAcompana}
                  />
                  <AcompanaCondicionesHogar
                    active={numeroVisita === 1}
                    esMenor={esMenor}
                    esAdolescente={usaEstructuraAdolescentes}
                    esFichaNinosPequenos={esFichaNinosPequenos}
                    omitirAsteriscos={omitirAsteriscosPreguntas}
                    numeroAdicional={numeroAdicional}
                  />
                </>
              )}

              {(numeroVisita !== null ||
                contactoAcompana === 'no_quiere_continuar') && (
                  <AcompanaCierrePlan
                    key={`cierre-plan-${numeroVisita ?? 'sin-visita'}`}
                    visita={numeroVisita ?? 0}
                    esUltimaVisita={esUltimaVisitaAcompana}
                    mostrarDetallesCierre={mostrarDetallesCierre}
                    esMenor={esMenor}
                    numeroAdicional={numeroAdicionalCierre}
                    altitudResidenciaMsnm={
                      casoEnAcompana.altitudResidenciaMsnm
                    }
                    faseCerrada={faseAcompanaCerrada}
                    onCerrarFase={() => setFaseAcompanaCerrada(true)}
                  />
                )}
            </section>
          </div>
        </div>
        {editarRespuestasAbierto && (
          <AcompanaSavedAnswersEditor
            numeroCaso={casoEnAcompana.numeroCaso}
            onClose={() => setEditarRespuestasAbierto(false)}
          />
        )}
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
            <span>Volver a Acompaña</span>
          </button>
        </div>
        {currentSubItem.id === 'anemia' ? (
          <GestionaAnemiaLookup
            participantes={participantes}
            apoderados={apoderados}
            onManageCase={setCasoEnAcompana}
            actionLabel="Acompañar caso"
          />
        ) : (
          <div className="flex-1" />
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Acompaña"
      className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
    >
      <div className="pb-4 border-b border-[#000077]/10 flex items-center gap-3">
        <HeartHandshake className="w-5 h-5 text-[#FC7000] shrink-0" />
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
          Acompaña
        </h1>
      </div>

      {/* Centered 4-button grid */}
      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-6">
          {ACOMPANA_BUTTONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSubSection(item.id)}
                className="group relative flex flex-col items-center justify-center gap-4 px-6 py-9 rounded-2xl bg-white border border-[#06CCCC]/45 shadow-[0_6px_24px_-12px_rgba(6,204,204,0.28)] hover:border-[#000077] hover:shadow-[0_12px_32px_-12px_rgba(0,0,119,0.22)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer text-center overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#06CCCC] via-[#06CCCC] to-[#000077] group-hover:from-[#000077] group-hover:via-[#06CCCC] group-hover:to-[#FC7000] transition-all"
                />
                <div className="w-12 h-12 rounded-xl bg-[#06CCCC]/18 border border-[#06CCCC]/35 group-hover:bg-[#000077] group-hover:border-[#000077] flex items-center justify-center transition-colors">
                  <Icon className="w-6 h-6 text-[#000077] group-hover:text-[#06CCCC] transition-colors" />
                </div>
                <span className="font-[Montserrat] text-sm sm:text-base font-semibold text-[#000077] group-hover:text-[#008C99] transition-colors leading-snug">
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
