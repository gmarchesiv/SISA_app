import { useState, type ComponentType } from 'react';
import type { Caso } from '@workspace/api-client-react';
import {
  ArrowLeft,
  ClipboardList,
  Droplet,
  HeartPulse,
  Stethoscope,
  Thermometer,
} from 'lucide-react';
import GestionaAnemiaLookup from '@/components/sections/GestionaAnemiaLookup';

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
  const currentSubItem =
    GESTIONA_BUTTONS.find((item) => item.id === activeSubSection) ?? null;

  if (casoEnGestion) {
    const nombreParticipante =
      `${casoEnGestion.apellidosParticipante}, ${casoEnGestion.nombresParticipante}`;
    const edad = `${casoEnGestion.edad} ${
      casoEnGestion.edad === 1 ? 'año' : 'años'
    }`;

    return (
      <section
        aria-label="Gestiona -Anemia"
        className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
      >
        <h1
          data-testid="heading-gestiona-anemia"
          className="font-[Montserrat] text-2xl font-bold tracking-tight text-[#000077]"
        >
          Gestiona -Anemia
        </h1>
        <p
          data-testid="text-participante-en-gestion"
          className="mt-6 text-lg font-semibold text-[#000077]"
        >
          {nombreParticipante}
        </p>
        <p
          data-testid="text-edad-participante-en-gestion"
          className="mt-1 text-base text-[#4D4D51]"
        >
          {edad}
        </p>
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
