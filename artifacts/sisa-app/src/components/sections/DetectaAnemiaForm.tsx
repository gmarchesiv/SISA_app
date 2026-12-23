import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, Calendar, ChevronDown, FileEdit, Search, X } from 'lucide-react';
import {
  useCreateCaso,
  useListCampanas,
  useListResponsables,
  useListUbigeoCatalogos,
  type Caso,
  type CasoInput,
  type Responsable,
} from '@workspace/api-client-react';
import FichaAnemiaAdolescentes from '@/components/sections/FichaAnemiaAdolescentes';
import FichaAnemiaGestantes from '@/components/sections/FichaAnemiaGestantes';
import FichaAnemiaMenoresUnAno from '@/components/sections/FichaAnemiaMenoresUnAno';
import FichaAnemiaNinosUnoADos from '@/components/sections/FichaAnemiaNinosUnoADos';
import FichaAnemiaNinosTresACuatro from '@/components/sections/FichaAnemiaNinosTresACuatro';
import FichaAnemiaNinosCincoOnce from '@/components/sections/FichaAnemiaNinosCincoOnce';
import CaseInfoBanner from '@/components/sections/CaseInfoBanner';
import {
  usePadronRecords,
  type ApoderadoRecord,
  type ParticipanteRecord,
} from '@/components/sections/usePadronRecords';

function calculateAge(isoDate: string): number | null {
  if (!isoDate) return null;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [year, month, day] = parts;
  const today = new Date();
  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() + 1 - month;
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

export function isAdultMaleOutsideEnabledRange(
  sexo: ParticipanteRecord['sexo'] | undefined,
  age: number | null,
): boolean {
  return sexo === 'Masculino' && age !== null && age > 17;
}

export default function DetectaAnemiaForm({
  onContinueAcompanaAnemia,
  onGoToGestionaAnemia,
}: {
  onContinueAcompanaAnemia: () => void;
  onGoToGestionaAnemia: () => void;
}) {
  const {
    apoderados: APODERADOS_DEMO,
    participantes: PARTICIPANTES_DEMO,
  } = usePadronRecords();
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedResponsable, setSelectedResponsable] =
    useState<Responsable | null>(null);
  const [selectedCampanaId, setSelectedCampanaId] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [autorizacionApoderado, setAutorizacionApoderado] = useState<
    'si' | 'no' | null
  >(null);
  const [dniApoderadoQuery, setDniApoderadoQuery] = useState('');
  const [apoderadoMenuOpen, setApoderadoMenuOpen] = useState(false);
  const [selectedApoderado, setSelectedApoderado] =
    useState<ApoderadoRecord | null>(null);
  const [selectedParticipante, setSelectedParticipante] =
    useState<ParticipanteRecord | null>(null);
  const [dniParticipanteQuery, setDniParticipanteQuery] = useState('');
  const [participanteDniMenuOpen, setParticipanteDniMenuOpen] = useState(false);
  const [participanteMenuOpen, setParticipanteMenuOpen] = useState<
    'apellidos' | 'nombres' | null
  >(null);
  const [departamento, setDepartamento] = useState('');
  const [provincia, setProvincia] = useState('');
  const [distrito, setDistrito] = useState('');
  const [departamentoResidencia, setDepartamentoResidencia] = useState('');
  const [provinciaResidencia, setProvinciaResidencia] = useState('');
  const [distritoResidencia, setDistritoResidencia] = useState('');
  const [estaGestando, setEstaGestando] = useState<
    'si' | 'no' | 'no_sabe' | null
  >(null);
  const [showGestantesQuestionnaire, setShowGestantesQuestionnaire] =
    useState(false);
  const [showMenoresUnAnoQuestionnaire, setShowMenoresUnAnoQuestionnaire] =
    useState(false);
  const [showNinosUnoADosQuestionnaire, setShowNinosUnoADosQuestionnaire] =
    useState(false);
  const [
    showNinosTresACuatroQuestionnaire,
    setShowNinosTresACuatroQuestionnaire,
  ] = useState(false);
  const [showNinosCincoOnceQuestionnaire, setShowNinosCincoOnceQuestionnaire] =
    useState(false);
  const [showFicha, setShowFicha] = useState(false);
  const [showEdadNoConsiderada, setShowEdadNoConsiderada] = useState(false);
  const [casoCreado, setCasoCreado] = useState<Caso | null>(null);
  const [errorCreacionCaso, setErrorCreacionCaso] = useState('');
  const createCasoMutation = useCreateCaso();
  const campanasQuery = useListCampanas();
  const ubigeoQuery = useListUbigeoCatalogos();
  const responsablesQuery = useListResponsables();

  const ubigeo = ubigeoQuery.data;
  const departamentos = ubigeo?.departamentos ?? [];
  const departamentoSeleccionado = departamentos.find(
    (item) => item.nombre === departamento,
  );
  const provincias = departamentoSeleccionado
    ? (ubigeo?.provincias ?? []).filter(
        (item) => item.departamentoId === departamentoSeleccionado.id,
      )
    : [];
  const provinciaSeleccionada = provincias.find(
    (item) => item.nombre === provincia,
  );
  const distritos = provinciaSeleccionada
    ? (ubigeo?.distritos ?? []).filter(
        (item) => item.provinciaId === provinciaSeleccionada.id,
      )
    : [];
  const distritoSeleccionado = distritos.find(
    (item) => item.nombre === distrito,
  );
  const altitudMsnm = distritoSeleccionado?.altitudMsnm ?? null;

  const departamentoResidenciaSeleccionado = departamentos.find(
    (item) => item.nombre === departamentoResidencia,
  );
  const provinciasResidencia = departamentoResidenciaSeleccionado
    ? (ubigeo?.provincias ?? []).filter(
        (item) =>
          item.departamentoId === departamentoResidenciaSeleccionado.id,
      )
    : [];
  const provinciaResidenciaSeleccionada = provinciasResidencia.find(
    (item) => item.nombre === provinciaResidencia,
  );
  const distritosResidencia = provinciaResidenciaSeleccionada
    ? (ubigeo?.distritos ?? []).filter(
        (item) => item.provinciaId === provinciaResidenciaSeleccionada.id,
      )
    : [];
  const distritoResidenciaSeleccionado = distritosResidencia.find(
    (item) => item.nombre === distritoResidencia,
  );
  const altitudResidenciaMsnm =
    distritoResidenciaSeleccionado?.altitudMsnm ?? null;

  const todayIso = new Date().toISOString().split('T')[0];
  const participantAge = calculateAge(fechaNacimiento);
  const edadFueraDeRango =
    isAdultMaleOutsideEnabledRange(selectedParticipante?.sexo, participantAge);
  const isAdult = participantAge !== null && participantAge >= 18;
  const showMinorAuthorization =
    participantAge !== null && participantAge < 18;
  const showEstaGestando =
    selectedParticipante?.sexo === 'Femenino' &&
    participantAge !== null &&
    participantAge >= 12;

  useEffect(() => {
    if (!showEstaGestando) {
      setEstaGestando(null);
      setShowGestantesQuestionnaire(false);
    }
  }, [showEstaGestando]);

  useEffect(() => {
    if (!selectedParticipante || !ubigeo) return;
    setParticipanteResidenceFromFourMonthLocation(selectedParticipante);
  }, [
    selectedParticipante?.id,
    selectedParticipante?.idDepartamento4m,
    selectedParticipante?.idProvincia4m,
    selectedParticipante?.idDistrito4m,
    ubigeo,
  ]);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const apoderadoDropdownRef = useRef<HTMLDivElement>(null);
  const participanteDropdownRef = useRef<HTMLDivElement>(null);
  const participanteDniDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
      if (
        apoderadoDropdownRef.current &&
        !apoderadoDropdownRef.current.contains(event.target as Node)
      ) {
        setApoderadoMenuOpen(false);
      }
      if (
        participanteDropdownRef.current &&
        !participanteDropdownRef.current.contains(event.target as Node)
      ) {
        setParticipanteMenuOpen(null);
      }
      if (
        participanteDniDropdownRef.current &&
        !participanteDniDropdownRef.current.contains(event.target as Node)
      ) {
        setParticipanteDniMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const responsables = responsablesQuery.data ?? [];
  const campanasAnemia = (campanasQuery.data ?? []).filter(
    (item) => item.programa.trim().toLocaleLowerCase() === 'anemia',
  );
  const filteredResponsables = responsables.filter((item) =>
    `${item.nombre} ${item.apellido}`
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase()),
  );

  const filteredApoderados = APODERADOS_DEMO.filter((item) => {
    const q = dniApoderadoQuery.trim().toLowerCase();
    const fullName = `${item.apellidos} ${item.nombres}`.toLowerCase();
    return item.dni.includes(q) || fullName.includes(q);
  });

  const adultParticipantes = PARTICIPANTES_DEMO.filter(
    (item) => item.apoderadoId === null,
  );
  const filteredAdultParticipantes = adultParticipantes.filter((item) => {
    const q = dniParticipanteQuery.trim().toLowerCase();
    const fullName = `${item.apellidos} ${item.nombres}`.toLowerCase();
    return item.dni.includes(q) || fullName.includes(q);
  });

  const availableParticipantes = selectedApoderado
    ? PARTICIPANTES_DEMO.filter(
        (item) => item.apoderadoId === selectedApoderado.id,
      )
    : PARTICIPANTES_DEMO.filter((item) => item.apoderadoId !== null);

  function syncParticipanteForApoderado(apoderado: ApoderadoRecord | null) {
    if (!apoderado) {
      setSelectedParticipante(null);
      setParticipanteMenuOpen(null);
      return;
    }
    const linked = PARTICIPANTES_DEMO.filter(
      (item) => item.apoderadoId === apoderado.id,
    );
    if (linked.length === 1) {
      setSelectedParticipante(linked[0]);
    } else {
      setSelectedParticipante(null);
    }
    setParticipanteMenuOpen(null);
  }

  function handleSelectResponsable(item: Responsable) {
    setSelectedResponsable(item);
    setSearchQuery(`${item.nombre} ${item.apellido}`);
    setMenuOpen(false);
  }

  function handleClearResponsable() {
    setSelectedResponsable(null);
    setSearchQuery('');
    setMenuOpen(false);
  }

  function handleSelectApoderado(item: ApoderadoRecord) {
    setSelectedApoderado(item);
    setDniApoderadoQuery(item.dni);
    setApoderadoMenuOpen(false);
    syncParticipanteForApoderado(item);
  }

  function handleClearApoderado() {
    setSelectedApoderado(null);
    setDniApoderadoQuery('');
    setApoderadoMenuOpen(false);
    syncParticipanteForApoderado(null);
  }

  function handleSelectParticipante(item: ParticipanteRecord) {
    setSelectedParticipante(item);
    setParticipanteMenuOpen(null);
    setParticipanteResidenceFromFourMonthLocation(item);
  }

  function handleSelectParticipanteByDni(item: ParticipanteRecord) {
    setSelectedParticipante(item);
    setDniParticipanteQuery(item.dni);
    setParticipanteDniMenuOpen(false);
    setParticipanteResidenceFromFourMonthLocation(item);
  }

  function setParticipanteResidenceFromFourMonthLocation(
    participante: ParticipanteRecord,
  ) {
    const departamento = ubigeo?.departamentos.find(
      (item) => item.id === participante.idDepartamento4m,
    );
    const provincia = ubigeo?.provincias.find(
      (item) =>
        item.id === participante.idProvincia4m &&
        item.departamentoId === participante.idDepartamento4m,
    );
    const distrito = ubigeo?.distritos.find(
      (item) =>
        item.id === participante.idDistrito4m &&
        item.provinciaId === participante.idProvincia4m,
    );
    setDepartamentoResidencia(departamento?.nombre ?? '');
    setProvinciaResidencia(provincia?.nombre ?? '');
    setDistritoResidencia(distrito?.nombre ?? '');
  }

  function handleClearParticipanteDni() {
    setSelectedParticipante(null);
    setDniParticipanteQuery('');
    setParticipanteDniMenuOpen(false);
  }

  function abrirFichaSeleccionada() {
    if (participantAge === 0) {
      setShowMenoresUnAnoQuestionnaire(true);
    } else if (participantAge === 1 || participantAge === 2) {
      setShowNinosUnoADosQuestionnaire(true);
    } else if (participantAge === 3 || participantAge === 4) {
      setShowNinosTresACuatroQuestionnaire(true);
    } else if (
      participantAge !== null &&
      participantAge >= 5 &&
      participantAge <= 11
    ) {
      setShowNinosCincoOnceQuestionnaire(true);
    } else if (estaGestando === 'si') {
      setShowGestantesQuestionnaire(true);
    } else if (edadFueraDeRango) {
      setShowEdadNoConsiderada(true);
    } else {
      setShowFicha(true);
    }
  }

  function handleCrearFicha() {
    setErrorCreacionCaso('');
    if (!fechaNacimiento || participantAge === null || !selectedParticipante) {
      setErrorCreacionCaso(
        'Complete la fecha de nacimiento y seleccione al participante antes de crear la ficha.',
      );
      return;
    }

    const apoderado =
      participantAge < 18 && autorizacionApoderado !== 'no'
        ? selectedApoderado
        : null;
    const payload: CasoInput = {
      nombresParticipante: selectedParticipante.nombres,
      idCampana: selectedCampanaId ? Number(selectedCampanaId) : null,
      apellidosParticipante: selectedParticipante.apellidos,
      fechaNacimiento,
      edad: participantAge,
      dniParticipante: selectedParticipante.dni,
      nombresApoderado: apoderado?.nombres ?? null,
      apellidosApoderado: apoderado?.apellidos ?? null,
      dniApoderado: apoderado?.dni ?? null,
      telefonoApoderado: apoderado?.telefono ?? null,
      telefonoParticipante: selectedParticipante.telefono ?? null,
      altitudResidenciaMsnm,
      esGestante: estaGestando === 'si',
      esMenorUnAno: participantAge === 0,
      esNinosUnoDos: participantAge === 1 || participantAge === 2,
      esNinosTresCuatro: participantAge === 3 || participantAge === 4,
      esNinosCincoOnce: participantAge !== null && participantAge >= 5 && participantAge <= 11,
    };

    if (
      casoCreado &&
      casoCreado.nombresParticipante === payload.nombresParticipante &&
      casoCreado.idCampana === payload.idCampana &&
      casoCreado.apellidosParticipante === payload.apellidosParticipante &&
      casoCreado.fechaNacimiento === payload.fechaNacimiento &&
      casoCreado.edad === payload.edad &&
      casoCreado.dniParticipante === payload.dniParticipante &&
      casoCreado.nombresApoderado === payload.nombresApoderado &&
      casoCreado.apellidosApoderado === payload.apellidosApoderado &&
      casoCreado.dniApoderado === payload.dniApoderado &&
      casoCreado.telefonoApoderado === payload.telefonoApoderado &&
      casoCreado.telefonoParticipante === payload.telefonoParticipante &&
      casoCreado.altitudResidenciaMsnm === payload.altitudResidenciaMsnm &&
      casoCreado.esGestante === payload.esGestante &&
      casoCreado.esMenorUnAno === payload.esMenorUnAno &&
      casoCreado.esNinosUnoDos === payload.esNinosUnoDos &&
      casoCreado.esNinosTresCuatro === payload.esNinosTresCuatro &&
      casoCreado.esNinosCincoOnce === payload.esNinosCincoOnce
    ) {
      abrirFichaSeleccionada();
      return;
    }

    createCasoMutation.mutate(
      { data: payload },
      {
        onSuccess: (caso) => {
          setCasoCreado(caso);
          abrirFichaSeleccionada();
        },
        onError: () => {
          setErrorCreacionCaso(
            'No se pudo guardar el caso. Verifique la conexión e intente nuevamente.',
          );
        },
      },
    );
  }

  function renderWithCaseNumber(content: ReactNode) {
    return (
      <>
        {casoCreado && <CaseInfoBanner caso={casoCreado} />}
        {content}
      </>
    );
  }

  if (showMenoresUnAnoQuestionnaire) {
    return renderWithCaseNumber(
      <FichaAnemiaMenoresUnAno
        participantName={
          selectedParticipante
            ? `${selectedParticipante.nombres} ${selectedParticipante.apellidos}`
            : undefined
        }
        altitudeMsnm={altitudResidenciaMsnm}
        participantDateOfBirth={fechaNacimiento}
        onContinueAcompanaAnemia={onContinueAcompanaAnemia}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={() => setShowMenoresUnAnoQuestionnaire(false)}
      />
    );
  }

  if (showNinosUnoADosQuestionnaire) {
    return renderWithCaseNumber(
      <FichaAnemiaNinosUnoADos
        participantName={
          selectedParticipante
            ? `${selectedParticipante.nombres} ${selectedParticipante.apellidos}`
            : undefined
        }
        participantAge={participantAge}
        altitudeMsnm={altitudResidenciaMsnm}
        onContinueAcompanaAnemia={onContinueAcompanaAnemia}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={() => setShowNinosUnoADosQuestionnaire(false)}
      />
    );
  }

  if (showNinosTresACuatroQuestionnaire) {
    return renderWithCaseNumber(
      <FichaAnemiaNinosTresACuatro
        participantName={
          selectedParticipante
            ? `${selectedParticipante.nombres} ${selectedParticipante.apellidos}`
            : undefined
        }
        participantAge={participantAge}
        altitudeMsnm={altitudResidenciaMsnm}
        onContinueAcompanaAnemia={onContinueAcompanaAnemia}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={() => setShowNinosTresACuatroQuestionnaire(false)}
      />
    );
  }

  if (showNinosCincoOnceQuestionnaire) {
    return renderWithCaseNumber(
      <FichaAnemiaNinosCincoOnce
        participantName={
          selectedParticipante
            ? `${selectedParticipante.nombres} ${selectedParticipante.apellidos}`
            : undefined
        }
        participantAge={participantAge}
        altitudeMsnm={altitudResidenciaMsnm}
        onContinueAcompanaAnemia={onContinueAcompanaAnemia}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={() => setShowNinosCincoOnceQuestionnaire(false)}
      />
    );
  }

  if (showGestantesQuestionnaire) {
    return renderWithCaseNumber(
      <FichaAnemiaGestantes
        participantName={
          selectedParticipante
            ? `${selectedParticipante.nombres} ${selectedParticipante.apellidos}`
            : undefined
        }
        participantAge={participantAge}
        altitudeMsnm={altitudResidenciaMsnm}
        numeroCaso={casoCreado?.numeroCaso}
        semanasGestacionInitial={
          casoCreado?.semanasGestacionDetecta ?? null
        }
        onGestationalWeeksSaved={(weeks) =>
          setCasoCreado((current) =>
            current ? { ...current, semanasGestacionDetecta: weeks } : current,
          )
        }
        onContinueAcompanaAnemia={onContinueAcompanaAnemia}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={() => {
          setShowGestantesQuestionnaire(false);
          setEstaGestando(null);
        }}
      />
    );
  }

  if (showEdadNoConsiderada) {
    return renderWithCaseNumber(
      <div className="py-6 w-full max-w-3xl">
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowEdadNoConsiderada(false)}
            className="inline-flex items-center gap-2 px-3 py-1.5 -ml-3 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a datos del participante</span>
          </button>
        </div>
        <section className="bg-white rounded-2xl border border-[#000077]/14 shadow-[0_8px_30px_-14px_rgba(0,0,119,0.12)] overflow-hidden">
          <div
            className="h-1.5 w-full bg-gradient-to-r from-white via-[#FFAD5F] to-[#FC7000]"
            aria-hidden="true"
          />
          <div className="px-6 sm:px-8 py-8 sm:py-10">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wider uppercase bg-[#FC7000]/12 text-[#FC7000] border border-[#FC7000]/25">
              ETAPA: DETECTA
            </span>
            <h2 className="mt-4 font-[Montserrat] text-lg sm:text-xl font-bold tracking-tight text-[#000077]">
              Fin de la ficha
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#4D4D51]" role="status">
              El rango de edad no está considerado dentro de los casos habilitados.
            </p>
          </div>
        </section>
      </div>
    );
  }

  if (showFicha) {
    const participantFullName = selectedParticipante
      ? `${selectedParticipante.nombres} ${selectedParticipante.apellidos}`
      : undefined;

    return renderWithCaseNumber(
      <FichaAnemiaAdolescentes
        participantName={participantFullName}
        participantAge={participantAge}
        altitudeMsnm={altitudResidenciaMsnm}
        onGoToGestionaAnemia={onGoToGestionaAnemia}
        onBack={() => setShowFicha(false)}
      />
    );
  }

  return (
    <div className="py-6 w-full max-w-3xl">
      {casoCreado && <CaseInfoBanner caso={casoCreado} />}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="bg-white rounded-2xl border border-[#000077]/14 shadow-[0_8px_30px_-14px_rgba(0,0,119,0.12)] overflow-hidden"
      >
        {/* Top Detecta accent bar */}
        <div
          className="h-1.5 w-full bg-gradient-to-r from-white via-[#FFAD5F] to-[#FC7000]"
          aria-hidden="true"
        />

        <div className="p-6 sm:p-8 space-y-8">
          {/* Subheader 1: RESPONSABLE DE SISA */}
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
              <span
                className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077] uppercase">
                RESPONSABLE DE SISA
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Nombre del responsable (searchable menu with magnifying glass) */}
              <div className="space-y-2" ref={dropdownRef}>
                <label
                  htmlFor="nombre-responsable-sisa"
                  className="block text-sm font-semibold text-[#000077]"
                >
                  Nombre del responsable
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#000077]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="nombre-responsable-sisa"
                    type="text"
                    role="combobox"
                    aria-expanded={menuOpen}
                    aria-autocomplete="list"
                    autoComplete="off"
                    placeholder="Buscar responsable..."
                    value={searchQuery}
                    onFocus={() => setMenuOpen(true)}
                    onChange={(e) => {
                      const nextValue = e.target.value;
                      setSearchQuery(nextValue);
                      setMenuOpen(true);
                      if (
                        selectedResponsable &&
                        nextValue !==
                          `${selectedResponsable.nombre} ${selectedResponsable.apellido}`
                      ) {
                        setSelectedResponsable(null);
                      }
                    }}
                    className="w-full h-11 pl-10 pr-16 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] placeholder:text-[#4D4D51]/55 transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                  />
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={handleClearResponsable}
                        aria-label="Limpiar selección"
                        className="p-1 rounded-md text-[#4D4D51]/70 hover:text-[#000077] transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setMenuOpen((prev) => !prev)}
                      aria-label="Desplegar lista de responsables"
                      className="p-1 rounded-md text-[#4D4D51]/70 hover:text-[#000077] transition-colors cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          menuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {menuOpen && (
                    <ul
                      role="listbox"
                      className="absolute z-20 mt-1.5 w-full max-h-56 overflow-y-auto rounded-xl bg-white border border-[#000077]/15 shadow-[0_12px_32px_-12px_rgba(0,0,119,0.22)] py-1.5"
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
                        filteredResponsables.map((item) => {
                          const isSelected =
                            selectedResponsable?.id === item.id;
                          return (
                            <li key={item.id} role="option" aria-selected={isSelected}>
                              <button
                                type="button"
                                onClick={() => handleSelectResponsable(item)}
                                className={`w-full px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer flex flex-col ${
                                  isSelected
                                    ? 'bg-[#000077]/8 text-[#000077] font-semibold'
                                    : 'text-[#4D4D51] hover:bg-[#1367FF]/8 hover:text-[#000077]'
                                }`}
                              >
                                <span>
                                  {item.nombre} {item.apellido}
                                </span>
                                <span className="text-xs text-[#4D4D51]/75">
                                  {item.cargo}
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
              </div>

              {/* Cargo del Responsable (auto-populated from match) */}
              <div className="space-y-2">
                <label
                  htmlFor="cargo-responsable-sisa"
                  className="block text-sm font-semibold text-[#000077]"
                >
                  Cargo del Responsable
                </label>
                <input
                  id="cargo-responsable-sisa"
                  type="text"
                  readOnly
                  value={selectedResponsable?.cargo ?? ''}
                  placeholder="Se completa automáticamente"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="campana-anemia"
                className="block text-sm font-semibold text-[#000077]"
              >
                Campaña
              </label>
              <select
                id="campana-anemia"
                value={selectedCampanaId}
                onChange={(event) => setSelectedCampanaId(event.target.value)}
                disabled={campanasQuery.isLoading || campanasQuery.isError}
                className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20 disabled:cursor-not-allowed disabled:bg-[#000077]/[0.03] disabled:text-[#4D4D51]/60"
              >
                <option value="">
                  {campanasQuery.isLoading
                    ? 'Cargando campañas de Anemia...'
                    : campanasQuery.isError
                      ? 'No se pudieron cargar las campañas'
                      : campanasAnemia.length > 0
                        ? 'Seleccione una campaña'
                        : 'No hay campañas de Anemia registradas'}
                </option>
                {campanasAnemia.map((campana) => (
                  <option key={campana.id} value={String(campana.id)}>
                    {campana.campana}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Subheader 2: DATOS DEL PARTICIPANTE */}
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#000077]/12">
              <span
                className="w-1 h-5 rounded-full bg-[#FC7000] shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-[Montserrat] text-sm sm:text-base font-bold tracking-wider text-[#000077] uppercase">
                DATOS DEL PARTICIPANTE
              </h2>
            </div>

            <div className="space-y-5 pt-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="fecha-nacimiento-participante"
                      className="block text-sm font-semibold text-[#000077]"
                    >
                      Fecha de nacimiento
                    </label>
                    <div className="relative">
                      <Calendar
                        className="w-4 h-4 text-[#000077]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="fecha-nacimiento-participante"
                        name="fecha_nacimiento"
                        type="date"
                        max={todayIso}
                        value={fechaNacimiento}
                        onChange={(e) => {
                          const nextDate = e.target.value;
                          setFechaNacimiento(nextDate);
                          const nextAge = calculateAge(nextDate);
                          const nextIsAdult =
                            nextAge !== null && nextAge >= 18;
                          if (nextIsAdult && !isAdult) {
                            setAutorizacionApoderado(null);
                            handleClearApoderado();
                            handleClearParticipanteDni();
                          } else if (!nextIsAdult && isAdult) {
                            handleClearParticipanteDni();
                          }
                        }}
                        className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="edad-participante"
                      className="block text-sm font-semibold text-[#000077]"
                    >
                      Edad
                    </label>
                    <input
                      id="edad-participante"
                      type="text"
                      readOnly
                      value={
                        participantAge !== null
                          ? `${participantAge} ${
                              participantAge === 1 ? 'año' : 'años'
                            }`
                          : ''
                      }
                      placeholder="Se calcula automáticamente"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-medium text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                    />
                  </div>
                </div>

                {participantAge !== null && (
                  <>
                {showMinorAuthorization && (
                  <fieldset className="space-y-3">
                    <legend className="text-sm font-semibold text-[#000077]">
                      ¿El menor de edad cuenta con la autorización del apoderado?
                    </legend>

                    <div className="flex flex-wrap items-center gap-6 pt-1">
                      <label className="inline-flex items-center gap-3 cursor-pointer select-none group">
                        <input
                          type="radio"
                          name="autorizacion_apoderado"
                          value="si"
                          checked={autorizacionApoderado === 'si'}
                          onChange={() => setAutorizacionApoderado('si')}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                            autorizacionApoderado === 'si'
                              ? 'border-[#000077] bg-[#000077]/5'
                              : 'border-[#4D4D51]/45 group-hover:border-[#1367FF]'
                          }`}
                        >
                          {autorizacionApoderado === 'si' && (
                            <span className="w-3 h-3 rounded-full bg-[#FC7000]" />
                          )}
                        </span>
                        <span
                          className={`text-sm sm:text-base font-medium ${
                            autorizacionApoderado === 'si'
                              ? 'text-[#000077] font-semibold'
                              : 'text-[#4D4D51]'
                          }`}
                        >
                          Sí
                        </span>
                      </label>

                      <label className="inline-flex items-center gap-3 cursor-pointer select-none group">
                        <input
                          type="radio"
                          name="autorizacion_apoderado"
                          value="no"
                          checked={autorizacionApoderado === 'no'}
                          onChange={() => {
                            setAutorizacionApoderado('no');
                            handleClearApoderado();
                          }}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                            autorizacionApoderado === 'no'
                              ? 'border-[#000077] bg-[#000077]/5'
                              : 'border-[#4D4D51]/45 group-hover:border-[#1367FF]'
                          }`}
                        >
                          {autorizacionApoderado === 'no' && (
                            <span className="w-3 h-3 rounded-full bg-[#FC7000]" />
                          )}
                        </span>
                        <span
                          className={`text-sm sm:text-base font-medium ${
                            autorizacionApoderado === 'no'
                              ? 'text-[#000077] font-semibold'
                              : 'text-[#4D4D51]'
                          }`}
                        >
                          No
                        </span>
                      </label>
                    </div>
                  </fieldset>
                )}

                {showMinorAuthorization && autorizacionApoderado !== 'no' && (
                  <div className="space-y-5">
                    <div
                      className="space-y-2 max-w-sm"
                      ref={apoderadoDropdownRef}
                    >
                      <label
                        htmlFor="dni-apoderado"
                        className="block text-sm font-semibold text-[#000077]"
                      >
                        DNI del apoderado
                      </label>
                      <div className="relative">
                        <Search
                          className="w-4 h-4 text-[#000077]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="dni-apoderado"
                          name="dni_apoderado"
                          type="text"
                          inputMode="numeric"
                          role="combobox"
                          aria-expanded={apoderadoMenuOpen}
                          aria-autocomplete="list"
                          autoComplete="off"
                          placeholder="Buscar DNI del apoderado..."
                          value={dniApoderadoQuery}
                          onFocus={() => setApoderadoMenuOpen(true)}
                          onChange={(e) => {
                            const nextValue = e.target.value;
                            setDniApoderadoQuery(nextValue);
                            setApoderadoMenuOpen(true);
                            const exactMatch =
                              APODERADOS_DEMO.find(
                                (item) => item.dni === nextValue.trim(),
                              ) ?? null;
                            setSelectedApoderado(exactMatch);
                            syncParticipanteForApoderado(exactMatch);
                          }}
                          className="w-full h-11 pl-10 pr-16 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] placeholder:text-[#4D4D51]/55 transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                        />
                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                          {dniApoderadoQuery && (
                            <button
                              type="button"
                              onClick={handleClearApoderado}
                              aria-label="Limpiar DNI del apoderado"
                              className="p-1 rounded-md text-[#4D4D51]/70 hover:text-[#000077] transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setApoderadoMenuOpen((prev) => !prev)
                            }
                            aria-label="Desplegar lista de apoderados"
                            className="p-1 rounded-md text-[#4D4D51]/70 hover:text-[#000077] transition-colors cursor-pointer"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                apoderadoMenuOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </div>

                        {apoderadoMenuOpen && (
                          <ul
                            role="listbox"
                            className="absolute z-20 mt-1.5 w-full max-h-56 overflow-y-auto rounded-xl bg-white border border-[#000077]/15 shadow-[0_12px_32px_-12px_rgba(0,0,119,0.22)] py-1.5"
                          >
                            {filteredApoderados.length > 0 ? (
                              filteredApoderados.map((item) => {
                                const isSelected =
                                  selectedApoderado?.id === item.id;
                                return (
                                  <li
                                    key={item.id}
                                    role="option"
                                    aria-selected={isSelected}
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSelectApoderado(item)
                                      }
                                      className={`w-full px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer flex flex-col ${
                                        isSelected
                                          ? 'bg-[#000077]/8 text-[#000077] font-semibold'
                                          : 'text-[#4D4D51] hover:bg-[#1367FF]/8 hover:text-[#000077]'
                                      }`}
                                    >
                                      <span className="font-medium text-[#000077]">
                                        {item.dni}
                                      </span>
                                      <span className="text-xs text-[#4D4D51]/75">
                                        {item.apellidos}, {item.nombres}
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
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label
                          htmlFor="apellidos-apoderado"
                          className="block text-sm font-semibold text-[#000077]"
                        >
                          Apellidos del apoderado
                        </label>
                        <input
                          id="apellidos-apoderado"
                          name="apellidos_apoderado"
                          type="text"
                          readOnly
                          value={selectedApoderado?.apellidos ?? ''}
                          placeholder="Se completa automáticamente"
                          className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="nombres-apoderado"
                          className="block text-sm font-semibold text-[#000077]"
                        >
                          Nombres del apoderado
                        </label>
                        <input
                          id="nombres-apoderado"
                          name="nombres_apoderado"
                          type="text"
                          readOnly
                          value={selectedApoderado?.nombres ?? ''}
                          placeholder="Se completa automáticamente"
                          className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Adult participant (>= 18): DNI del participante lookup + auto-populated Apellidos & Nombres */}
                {isAdult ? (
                  <div className="space-y-5">
                    <div
                      className="space-y-2 max-w-sm"
                      ref={participanteDniDropdownRef}
                    >
                      <label
                        htmlFor="dni-participante"
                        className="block text-sm font-semibold text-[#000077]"
                      >
                        DNI del participante
                      </label>
                      <div className="relative">
                        <Search
                          className="w-4 h-4 text-[#000077]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="dni-participante"
                          name="dni_participante"
                          type="text"
                          inputMode="numeric"
                          role="combobox"
                          aria-expanded={participanteDniMenuOpen}
                          aria-autocomplete="list"
                          autoComplete="off"
                          placeholder="Buscar DNI del participante..."
                          value={dniParticipanteQuery}
                          onFocus={() => setParticipanteDniMenuOpen(true)}
                          onChange={(e) => {
                            const nextValue = e.target.value;
                            setDniParticipanteQuery(nextValue);
                            setParticipanteDniMenuOpen(true);
                            const exactMatch =
                              adultParticipantes.find(
                                (item) => item.dni === nextValue.trim(),
                              ) ?? null;
                            setSelectedParticipante(exactMatch);
                          }}
                          className="w-full h-11 pl-10 pr-16 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] placeholder:text-[#4D4D51]/55 transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20"
                        />
                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                          {dniParticipanteQuery && (
                            <button
                              type="button"
                              onClick={handleClearParticipanteDni}
                              aria-label="Limpiar DNI del participante"
                              className="p-1 rounded-md text-[#4D4D51]/70 hover:text-[#000077] transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setParticipanteDniMenuOpen((prev) => !prev)
                            }
                            aria-label="Desplegar lista de participantes"
                            className="p-1 rounded-md text-[#4D4D51]/70 hover:text-[#000077] transition-colors cursor-pointer"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                participanteDniMenuOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </div>

                        {participanteDniMenuOpen && (
                          <ul
                            role="listbox"
                            className="absolute z-20 mt-1.5 w-full max-h-56 overflow-y-auto rounded-xl bg-white border border-[#000077]/15 shadow-[0_12px_32px_-12px_rgba(0,0,119,0.22)] py-1.5"
                          >
                            {filteredAdultParticipantes.length > 0 ? (
                              filteredAdultParticipantes.map((item) => {
                                const isSelected =
                                  selectedParticipante?.id === item.id;
                                return (
                                  <li
                                    key={item.id}
                                    role="option"
                                    aria-selected={isSelected}
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSelectParticipanteByDni(item)
                                      }
                                      className={`w-full px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer flex flex-col ${
                                        isSelected
                                          ? 'bg-[#000077]/8 text-[#000077] font-semibold'
                                          : 'text-[#4D4D51] hover:bg-[#1367FF]/8 hover:text-[#000077]'
                                      }`}
                                    >
                                      <span className="font-medium text-[#000077]">
                                        {item.dni}
                                      </span>
                                      <span className="text-xs text-[#4D4D51]/75">
                                        {item.apellidos}, {item.nombres}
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
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label
                          htmlFor="apellidos-participante-auto"
                          className="block text-sm font-semibold text-[#000077]"
                        >
                          Apellidos del participante
                        </label>
                        <input
                          id="apellidos-participante-auto"
                          name="apellidos_participante"
                          type="text"
                          readOnly
                          value={selectedParticipante?.apellidos ?? ''}
                          placeholder="Se completa automáticamente"
                          className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="nombres-participante-auto"
                          className="block text-sm font-semibold text-[#000077]"
                        >
                          Nombres del participante
                        </label>
                        <input
                          id="nombres-participante-auto"
                          name="nombres_participante"
                          type="text"
                          readOnly
                          value={selectedParticipante?.nombres ?? ''}
                          placeholder="Se completa automáticamente"
                          className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Minor participant (< 18): Apellidos y Nombres del participante (selectable, linked to apoderado) */
                  <div
                    className="grid grid-cols-1 md:grid-cols-2 gap-5"
                    ref={participanteDropdownRef}
                  >
                  <div className="space-y-2 relative">
                    <label
                      htmlFor="apellidos-participante"
                      className="block text-sm font-semibold text-[#000077]"
                    >
                      Apellidos del participante
                    </label>
                    <button
                      id="apellidos-participante"
                      type="button"
                      aria-expanded={participanteMenuOpen === 'apellidos'}
                      onClick={() =>
                        setParticipanteMenuOpen((prev) =>
                          prev === 'apellidos' ? null : 'apellidos',
                        )
                      }
                      className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-left flex items-center justify-between gap-2 transition-colors hover:border-[#1367FF] focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20 cursor-pointer"
                    >
                      <span
                        className={
                          selectedParticipante
                            ? 'text-[#000077] truncate'
                            : 'text-[#4D4D51]/55 truncate'
                        }
                      >
                        {selectedParticipante?.apellidos ??
                          'Seleccionar participante...'}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#4D4D51]/70 shrink-0 transition-transform ${
                          participanteMenuOpen === 'apellidos'
                            ? 'rotate-180'
                            : ''
                        }`}
                      />
                    </button>

                    {participanteMenuOpen === 'apellidos' && (
                      <ul
                        role="listbox"
                        className="absolute z-20 mt-1.5 w-full max-h-56 overflow-y-auto rounded-xl bg-white border border-[#000077]/15 shadow-[0_12px_32px_-12px_rgba(0,0,119,0.22)] py-1.5"
                      >
                        {availableParticipantes.map((item) => {
                          const isSelected =
                            selectedParticipante?.id === item.id;
                          return (
                            <li
                              key={item.id}
                              role="option"
                              aria-selected={isSelected}
                            >
                              <button
                                type="button"
                                onClick={() => handleSelectParticipante(item)}
                                className={`w-full px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer flex flex-col ${
                                  isSelected
                                    ? 'bg-[#000077]/8 text-[#000077] font-semibold'
                                    : 'text-[#4D4D51] hover:bg-[#1367FF]/8 hover:text-[#000077]'
                                }`}
                              >
                                <span className="font-medium text-[#000077]">
                                  {item.apellidos}
                                </span>
                                <span className="text-xs text-[#4D4D51]/75">
                                  {item.nombres}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <div className="space-y-2 relative">
                    <label
                      htmlFor="nombres-participante"
                      className="block text-sm font-semibold text-[#000077]"
                    >
                      Nombres del participante
                    </label>
                    <button
                      id="nombres-participante"
                      type="button"
                      aria-expanded={participanteMenuOpen === 'nombres'}
                      onClick={() =>
                        setParticipanteMenuOpen((prev) =>
                          prev === 'nombres' ? null : 'nombres',
                        )
                      }
                      className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-left flex items-center justify-between gap-2 transition-colors hover:border-[#1367FF] focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20 cursor-pointer"
                    >
                      <span
                        className={
                          selectedParticipante
                            ? 'text-[#000077] truncate'
                            : 'text-[#4D4D51]/55 truncate'
                        }
                      >
                        {selectedParticipante?.nombres ??
                          'Seleccionar participante...'}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#4D4D51]/70 shrink-0 transition-transform ${
                          participanteMenuOpen === 'nombres' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {participanteMenuOpen === 'nombres' && (
                      <ul
                        role="listbox"
                        className="absolute z-20 mt-1.5 w-full max-h-56 overflow-y-auto rounded-xl bg-white border border-[#000077]/15 shadow-[0_12px_32px_-12px_rgba(0,0,119,0.22)] py-1.5"
                      >
                        {availableParticipantes.map((item) => {
                          const isSelected =
                            selectedParticipante?.id === item.id;
                          return (
                            <li
                              key={item.id}
                              role="option"
                              aria-selected={isSelected}
                            >
                              <button
                                type="button"
                                onClick={() => handleSelectParticipante(item)}
                                className={`w-full px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer flex flex-col ${
                                  isSelected
                                    ? 'bg-[#000077]/8 text-[#000077] font-semibold'
                                    : 'text-[#4D4D51] hover:bg-[#1367FF]/8 hover:text-[#000077]'
                                }`}
                              >
                                <span className="font-medium text-[#000077]">
                                  {item.nombres}
                                </span>
                                <span className="text-xs text-[#4D4D51]/75">
                                  {item.apellidos}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </div>
                )}

                {/* Sexo del participante (preloaded from participant table) */}
                <div className="space-y-2 max-w-sm">
                  <label
                    htmlFor="sexo-participante"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    Sexo del participante
                  </label>
                  <input
                    id="sexo-participante"
                    name="sexo_participante"
                    type="text"
                    readOnly
                    value={selectedParticipante?.sexo ?? ''}
                    placeholder="Se completa automáticamente"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-medium text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                  />
                </div>

                {ubigeoQuery.isError && (
                  <p className="text-sm text-[#FC7000]" role="alert">
                    No se pudo cargar el catálogo de departamentos, provincias y distritos.
                    {` ${ubigeoQuery.error.message}`}
                  </p>
                )}
                {ubigeoQuery.isSuccess && departamentos.length === 0 && (
                  <p className="text-sm text-[#FC7000]" role="alert">
                    El catálogo de ubicaciones está vacío.
                  </p>
                )}

                {/* Distrito donde se toma la muestra: Departamento, Provincia, Distrito */}
                <fieldset className="space-y-3 pt-1">
                  <legend className="text-sm font-semibold text-[#000077]">
                    Distrito donde se toma la muestra
                  </legend>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="muestra-departamento"
                        className="block text-xs font-semibold text-[#4D4D51]"
                      >
                        Departamento
                      </label>
                      <div className="relative">
                        <select
                          id="muestra-departamento"
                          name="departamento"
                          value={departamento}
                          disabled={
                            ubigeoQuery.isLoading ||
                            ubigeoQuery.isError ||
                            departamentos.length === 0
                          }
                          onChange={(e) => {
                            setDepartamento(e.target.value);
                            setProvincia('');
                            setDistrito('');
                          }}
                          className="w-full h-11 pl-3.5 pr-9 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] appearance-none transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20 cursor-pointer"
                        >
                          <option value="">
                            {ubigeoQuery.isLoading
                              ? 'Cargando...'
                              : 'Seleccionar...'}
                          </option>
                          {departamentos.map((dep) => (
                            <option key={dep.id} value={dep.nombre}>
                              {dep.nombre}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-4 h-4 text-[#4D4D51]/70 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="muestra-provincia"
                        className="block text-xs font-semibold text-[#4D4D51]"
                      >
                        Provincia
                      </label>
                      <div className="relative">
                        <select
                          id="muestra-provincia"
                          name="provincia"
                          value={provincia}
                          disabled={!departamento || provincias.length === 0}
                          onChange={(e) => {
                            setProvincia(e.target.value);
                            setDistrito('');
                          }}
                          className="w-full h-11 pl-3.5 pr-9 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] appearance-none transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20 disabled:bg-[#000077]/[0.03] disabled:text-[#4D4D51]/50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <option value="">Seleccionar...</option>
                          {provincias.map((prov) => (
                            <option key={prov.id} value={prov.nombre}>
                              {prov.nombre}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-4 h-4 text-[#4D4D51]/70 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="muestra-distrito"
                        className="block text-xs font-semibold text-[#4D4D51]"
                      >
                        Distrito
                      </label>
                      <div className="relative">
                        <select
                          id="muestra-distrito"
                          name="distrito"
                          value={distrito}
                          disabled={!provincia || distritos.length === 0}
                          onChange={(e) => setDistrito(e.target.value)}
                          className="w-full h-11 pl-3.5 pr-9 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] appearance-none transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20 disabled:bg-[#000077]/[0.03] disabled:text-[#4D4D51]/50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <option value="">Seleccionar...</option>
                          {distritos.map((dist) => (
                            <option key={dist.id} value={dist.nombre}>
                              {dist.nombre}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-4 h-4 text-[#4D4D51]/70 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>
                </fieldset>

                {/* Altitud de la ciudad o comunidad donde se toma la muestra (msnm) */}
                <div className="space-y-2 max-w-md">
                  <label
                    htmlFor="altitud-muestra-msnm"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    Altitud de la ciudad o comunidad donde se toma la muestra (msnm)
                  </label>
                  <input
                    id="altitud-muestra-msnm"
                    name="altitud_msnm"
                    type="text"
                    readOnly
                    value={altitudMsnm !== null ? `${altitudMsnm} msnm` : ''}
                    placeholder="Se completa automáticamente según distrito"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-medium text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                  />
                </div>

                {/* Nombre del distrito donde vivió los últimos 4 meses */}
                <fieldset className="space-y-3 pt-1">
                  <legend className="text-sm font-semibold text-[#000077]">
                    Nombre del distrito donde vivió los últimos 4 meses
                  </legend>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="residencia-departamento"
                        className="block text-xs font-semibold text-[#4D4D51]"
                      >
                        Departamento
                      </label>
                      <div className="relative">
                        <select
                          id="residencia-departamento"
                          name="departamento_residencia"
                          value={departamentoResidencia}
                          disabled={
                            ubigeoQuery.isLoading ||
                            ubigeoQuery.isError ||
                            departamentos.length === 0
                          }
                          onChange={(e) => {
                            setDepartamentoResidencia(e.target.value);
                            setProvinciaResidencia('');
                            setDistritoResidencia('');
                          }}
                          className="w-full h-11 pl-3.5 pr-9 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] appearance-none transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20 cursor-pointer"
                        >
                          <option value="">
                            {ubigeoQuery.isLoading
                              ? 'Cargando...'
                              : 'Seleccionar...'}
                          </option>
                          {departamentos.map((dep) => (
                            <option key={dep.id} value={dep.nombre}>
                              {dep.nombre}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-4 h-4 text-[#4D4D51]/70 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="residencia-provincia"
                        className="block text-xs font-semibold text-[#4D4D51]"
                      >
                        Provincia
                      </label>
                      <div className="relative">
                        <select
                          id="residencia-provincia"
                          name="provincia_residencia"
                          value={provinciaResidencia}
                          disabled={
                            !departamentoResidencia ||
                            provinciasResidencia.length === 0
                          }
                          onChange={(e) => {
                            setProvinciaResidencia(e.target.value);
                            setDistritoResidencia('');
                          }}
                          className="w-full h-11 pl-3.5 pr-9 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] appearance-none transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20 disabled:bg-[#000077]/[0.03] disabled:text-[#4D4D51]/50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <option value="">Seleccionar...</option>
                          {provinciasResidencia.map((prov) => (
                            <option key={prov.id} value={prov.nombre}>
                              {prov.nombre}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-4 h-4 text-[#4D4D51]/70 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="residencia-distrito"
                        className="block text-xs font-semibold text-[#4D4D51]"
                      >
                        Distrito
                      </label>
                      <div className="relative">
                        <select
                          id="residencia-distrito"
                          name="distrito_residencia"
                          value={distritoResidencia}
                          disabled={
                            !provinciaResidencia ||
                            distritosResidencia.length === 0
                          }
                          onChange={(e) =>
                            setDistritoResidencia(e.target.value)
                          }
                          className="w-full h-11 pl-3.5 pr-9 rounded-lg border border-[#4D4D51]/25 bg-white text-sm text-[#000077] appearance-none transition-colors focus:outline-none focus:border-[#1367FF] focus:ring-2 focus:ring-[#1367FF]/20 disabled:bg-[#000077]/[0.03] disabled:text-[#4D4D51]/50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <option value="">Seleccionar...</option>
                          {distritosResidencia.map((dist) => (
                            <option key={dist.id} value={dist.nombre}>
                              {dist.nombre}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="w-4 h-4 text-[#4D4D51]/70 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>
                </fieldset>

                {/* Altitud de la ciudad o comunidad donde vivió los últimos 4 meses (msnm) */}
                <div className="space-y-2 max-w-md">
                  <label
                    htmlFor="altitud-residencia-msnm"
                    className="block text-sm font-semibold text-[#000077]"
                  >
                    Altitud de la ciudad o comunidad donde vivió los últimos 4 meses (msnm)
                  </label>
                  <input
                    id="altitud-residencia-msnm"
                    name="altitud_residencia_msnm"
                    type="text"
                    readOnly
                    value={
                      altitudResidenciaMsnm !== null
                        ? `${altitudResidenciaMsnm} msnm`
                        : ''
                    }
                    placeholder="Se completa automáticamente según distrito"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#4D4D51]/20 bg-[#000077]/[0.03] text-sm font-medium text-[#000077] placeholder:text-[#4D4D51]/50 cursor-default focus:outline-none"
                  />
                </div>

                {/* ¿Está gestando? (only if Femenino and age >= 12) */}
                {showEstaGestando && (
                <fieldset className="space-y-3 pt-1">
                  <legend className="text-sm font-semibold text-[#000077]">
                    ¿Está gestando?
                  </legend>

                  <div className="flex flex-wrap items-center gap-6 pt-1">
                    {(
                      [
                        { value: 'si', label: 'Sí' },
                        { value: 'no', label: 'No' },
                        { value: 'no_sabe', label: 'No sabe' },
                      ] as const
                    ).map((option) => {
                      const isChecked = estaGestando === option.value;
                      return (
                        <label
                          key={option.value}
                          className="inline-flex items-center gap-3 cursor-pointer select-none group"
                        >
                          <input
                            type="radio"
                            name="esta_gestando"
                            value={option.value}
                            checked={isChecked}
                            onChange={() => setEstaGestando(option.value)}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                              isChecked
                                ? 'border-[#000077] bg-[#000077]/5'
                                : 'border-[#4D4D51]/45 group-hover:border-[#1367FF]'
                            }`}
                          >
                            {isChecked && (
                              <span className="w-3 h-3 rounded-full bg-[#FC7000]" />
                            )}
                          </span>
                          <span
                            className={`text-sm sm:text-base font-medium ${
                              isChecked
                                ? 'text-[#000077] font-semibold'
                                : 'text-[#4D4D51]'
                            }`}
                          >
                            {option.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                )}
                  </>
                )}
            </div>
          </div>

          {/* Action button at the end of the form */}
          {errorCreacionCaso && (
            <p
              className="text-sm text-[#FC7000] bg-[#FC7000]/8 border border-[#FC7000]/25 rounded-lg px-3.5 py-2.5 font-medium"
              role="alert"
            >
              {errorCreacionCaso}
            </p>
          )}
          <div className="pt-4 border-t border-[#000077]/10 flex justify-end">
            <button
              type="button"
              onClick={handleCrearFicha}
              disabled={createCasoMutation.isPending}
              className="inline-flex items-center justify-center gap-2.5 px-6 h-11 rounded-lg bg-[#000077] hover:bg-[#1367FF] active:bg-[#00005c] text-white font-semibold text-sm tracking-wide transition-colors cursor-pointer shadow-sm disabled:opacity-60 disabled:cursor-wait"
            >
              <FileEdit className="w-4 h-4 shrink-0" />
              <span>
                {createCasoMutation.isPending ? 'Creando caso...' : 'Crear ficha'}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
