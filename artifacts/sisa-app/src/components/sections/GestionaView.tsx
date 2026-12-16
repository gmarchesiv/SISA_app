import { useEffect, useRef, useState, type ComponentType } from 'react';
import type { Caso } from '@workspace/api-client-react';
import {
  ArrowLeft,
  ChevronDown,
  ClipboardList,
  Droplet,
  HeartPulse,
  Search,
  Stethoscope,
  Thermometer,
  X,
} from 'lucide-react';
import GestionaAnemiaLookup from '@/components/sections/GestionaAnemiaLookup';
import {
  RESPONSABLES_DEMO,
  type ResponsableSisa,
} from '@/components/sections/responsablesSisa';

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
}

export default function GestionaView({
  activeSubSection,
  onSelectSubSection,
}: GestionaViewProps) {
  const [casoEnGestion, setCasoEnGestion] = useState<Caso | null>(null);
  const [responsableQuery, setResponsableQuery] = useState('');
  const [responsableMenuOpen, setResponsableMenuOpen] = useState(false);
  const [selectedResponsable, setSelectedResponsable] =
    useState<ResponsableSisa | null>(null);
  const [contactoLlamada, setContactoLlamada] = useState<string | null>(null);
  const [segundoContacto, setSegundoContacto] = useState<string | null>(null);
  const [asistioEstablecimiento, setAsistioEstablecimiento] = useState<
    string | null
  >(null);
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

  const filteredResponsables = RESPONSABLES_DEMO.filter((responsable) =>
    responsable.nombre
      .toLowerCase()
      .includes(responsableQuery.trim().toLowerCase()),
  );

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

    return (
      <section
        aria-label="Ficha Gestiona Anemia - Adolescentes"
        className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
      >
        <form
          onSubmit={(event) => event.preventDefault()}
          className="overflow-hidden rounded-2xl border border-[#000077]/14 bg-white shadow-[0_8px_30px_-14px_rgba(0,0,119,0.12)]"
        >
          <div
            className="h-1.5 w-full bg-gradient-to-r from-white via-[#1367FF] to-[#000077]"
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#000077]/10 px-6 pb-5 pt-6 sm:px-8 sm:pt-8">
            <div className="space-y-1.5">
              <span className="inline-flex items-center rounded-full border border-[#1367FF]/25 bg-[#1367FF]/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#1367FF]">
                ETAPA: GESTIONA
              </span>
              <h1
                data-testid="heading-gestiona-anemia"
                className="font-[Montserrat] text-lg font-bold tracking-tight text-[#000077] sm:text-xl"
              >
                Ficha Gestiona Anemia - Adolescentes
              </h1>
            </div>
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

          <div className="space-y-7 p-6 sm:p-8">
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                1. Responsable de SISA en GESTIONA: apellidos y nombres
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
                      nextValue !== selectedResponsable.nombre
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
                    {filteredResponsables.length > 0 ? (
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
                                setResponsableQuery(responsable.nombre);
                                setResponsableMenuOpen(false);
                              }}
                              className={`flex w-full cursor-pointer flex-col px-3.5 py-2.5 text-left text-sm transition-colors ${
                                isSelected
                                  ? 'bg-[#000077]/8 font-semibold text-[#000077]'
                                  : 'text-[#4D4D51] hover:bg-[#1367FF]/8 hover:text-[#000077]'
                              }`}
                            >
                              <span>{responsable.nombre}</span>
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
                2. Responsable de SISA en GESTIONA: cargo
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
                3. ¿Se logró el contacto por llamada con el adolescente o su
                apoderado?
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
                  4. ¿El adolescente derivado acudió al establecimiento de
                  destino? *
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
                        onChange={() => setAsistioEstablecimiento(option.value)}
                        className="accent-[#000077]"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {(contactoLlamada === 'no_contesta' ||
              contactoLlamada === 'numero_errado_apagado') && (
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-[#000077] sm:text-base">
                  ¿Se le contactará una segunda vez?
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
                        onChange={() => setSegundoContacto(option.value)}
                        className="accent-[#000077]"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {(contactoLlamada === 'no_quiere_continuar' ||
              segundoContacto === 'si') && (
              <p
                data-testid="status-gestiona-caso-cerrado"
                role="status"
                className="rounded-lg border border-[#06CCCC]/35 bg-[#06CCCC]/[0.08] px-4 py-3 text-sm font-semibold text-[#000077]"
              >
                Se terminó la fase Gestiona. Se cierra el caso
              </p>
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
          </div>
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
            <GestionaAnemiaLookup onManageCase={setCasoEnGestion} />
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
