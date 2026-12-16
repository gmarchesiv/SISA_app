import { useState, type ComponentType } from 'react';
import type { Caso } from '@workspace/api-client-react';
import {
  ArrowLeft,
  Droplet,
  HeartHandshake,
  HeartPulse,
  Stethoscope,
  Thermometer,
} from 'lucide-react';
import GestionaAnemiaLookup from '@/components/sections/GestionaAnemiaLookup';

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

interface AcompanaViewProps {
  activeSubSection: AcompanaSubSectionId | null;
  onSelectSubSection: (id: AcompanaSubSectionId | null) => void;
}

export default function AcompanaView({
  activeSubSection,
  onSelectSubSection,
}: AcompanaViewProps) {
  const [casoEnAcompana, setCasoEnAcompana] = useState<Caso | null>(null);
  const currentSubItem =
    ACOMPANA_BUTTONS.find((item) => item.id === activeSubSection) ?? null;

  if (activeSubSection === 'anemia' && casoEnAcompana) {
    const participantName = `${casoEnAcompana.apellidosParticipante}, ${casoEnAcompana.nombresParticipante}`;

    return (
      <section
        aria-label="Ficha Acompaña Anemia"
        className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
      >
        <div className="pb-4 border-b border-[#000077]/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Droplet className="w-5 h-5 text-[#FC7000] shrink-0" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
              Ficha Acompaña Anemia
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setCasoEnAcompana(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a casos</span>
          </button>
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
          <div className="min-h-40 p-6 sm:p-8" />
        </div>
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
