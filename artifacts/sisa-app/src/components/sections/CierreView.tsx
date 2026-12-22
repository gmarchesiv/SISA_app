import { type ComponentType } from 'react';
import {
  ArrowLeft,
  ClipboardCheck,
  HeartHandshake,
} from 'lucide-react';

export type CierreSubSectionId = 'gestiona' | 'acompana';

interface CierreSubSectionItem {
  id: CierreSubSectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const CIERRE_SUBSECTIONS: CierreSubSectionItem[] = [
  { id: 'gestiona', label: 'Gestiona', icon: ClipboardCheck },
  { id: 'acompana', label: 'Acompaña', icon: HeartHandshake },
];

interface CierreViewProps {
  activeSubSection: CierreSubSectionId | null;
  onSelectSubSection: (id: CierreSubSectionId | null) => void;
}

export default function CierreView({
  activeSubSection,
  onSelectSubSection,
}: CierreViewProps) {
  const currentSubItem =
    CIERRE_SUBSECTIONS.find((item) => item.id === activeSubSection) ?? null;

  if (currentSubItem) {
    const SubIcon = currentSubItem.icon;
    return (
      <section
        aria-label={`Cierre ${currentSubItem.label}`}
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
            data-testid="button-volver-cierre"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Cierre</span>
          </button>
        </div>
        <div className="flex-1" />
      </section>
    );
  }

  return (
    <section
      aria-label="Cierre"
      className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
    >
      <div className="pb-4 border-b border-[#000077]/10 flex items-center gap-3">
        <ClipboardCheck className="w-5 h-5 text-[#FC7000] shrink-0" />
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
          Cierre
        </h1>
      </div>

      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-2xl flex flex-wrap items-stretch justify-center gap-5">
          {CIERRE_SUBSECTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSubSection(item.id)}
                className="group relative w-full sm:w-[calc(50%-0.625rem)] flex flex-col items-center justify-center gap-4 px-6 py-8 rounded-2xl bg-white border-2 border-[#000077]/35 shadow-[0_6px_24px_-12px_rgba(0,0,119,0.18)] hover:border-[#1367FF] hover:shadow-[0_12px_32px_-12px_rgba(19,103,255,0.28)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer text-center overflow-hidden"
                data-testid={`button-cierre-${item.id}`}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1 bg-[#000077] group-hover:bg-[#1367FF] transition-colors"
                />
                <div className="w-12 h-12 rounded-xl bg-[#000077]/8 border border-[#000077]/20 group-hover:bg-[#000077] group-hover:border-[#000077] flex items-center justify-center transition-colors">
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
