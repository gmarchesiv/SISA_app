import { type ComponentType } from 'react';
import {
  ArrowLeft,
  ClipboardList,
  Droplet,
  HeartPulse,
  Stethoscope,
  Thermometer,
} from 'lucide-react';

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
  const currentSubItem =
    GESTIONA_BUTTONS.find((item) => item.id === activeSubSection) ?? null;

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
        <div className="flex-1" />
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
                className="group relative flex flex-col items-center justify-center gap-4 px-6 py-9 rounded-2xl bg-white border border-[#1367FF]/25 shadow-[0_6px_24px_-12px_rgba(19,103,255,0.18)] hover:border-[#1367FF] hover:shadow-[0_12px_32px_-12px_rgba(19,103,255,0.3)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer text-center overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1 bg-[#1367FF] group-hover:bg-[#FC7000] transition-colors"
                />
                <div className="w-12 h-12 rounded-xl bg-[#1367FF]/10 group-hover:bg-[#1367FF] flex items-center justify-center transition-colors">
                  <Icon className="w-6 h-6 text-[#1367FF] group-hover:text-white transition-colors" />
                </div>
                <span className="font-[Montserrat] text-sm sm:text-base font-semibold text-[#1367FF] group-hover:text-[#000077] transition-colors leading-snug">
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
