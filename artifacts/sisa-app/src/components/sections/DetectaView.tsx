import { useState, type ComponentType } from 'react';
import {
  Activity,
  ArrowLeft,
  Droplet,
  HeartPulse,
  Stethoscope,
  Thermometer,
} from 'lucide-react';
import type { Caso } from '@workspace/api-client-react';
import DetectaAnemiaForm from '@/components/sections/DetectaAnemiaForm';
import DetectaAnemiaCaseEditor from '@/components/sections/DetectaAnemiaCaseEditor';
import GestionaAnemiaLookup from '@/components/sections/GestionaAnemiaLookup';
import { usePadronRecords } from '@/components/sections/usePadronRecords';

export type DetectaSubSectionId =
  | 'anemia'
  | 'dengue'
  | 'tuberculosis'
  | 'diabetes_hipertension';

interface DetectaButtonItem {
  id: DetectaSubSectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const DETECTA_BUTTONS: DetectaButtonItem[] = [
  { id: 'anemia', label: 'Anemia', icon: Droplet },
  { id: 'dengue', label: 'Dengue', icon: Thermometer },
  { id: 'tuberculosis', label: 'Tuberculosis', icon: Stethoscope },
  {
    id: 'diabetes_hipertension',
    label: 'Diabetes e Hipertensión',
    icon: HeartPulse,
  },
];

interface DetectaViewProps {
  activeSubSection: DetectaSubSectionId | null;
  onSelectSubSection: (id: DetectaSubSectionId | null) => void;
  onContinueAcompanaAnemia: () => void;
  onGoToGestionaAnemia: () => void;
}

export default function DetectaView({
  activeSubSection,
  onSelectSubSection,
  onContinueAcompanaAnemia,
  onGoToGestionaAnemia,
}: DetectaViewProps) {
  const { participantes, apoderados } = usePadronRecords();
  const [anemiaMode, setAnemiaMode] = useState<'intro' | 'create' | 'edit'>(
    'intro',
  );
  const [casoParaEditar, setCasoParaEditar] = useState<Caso | null>(null);
  const currentSubItem =
    DETECTA_BUTTONS.find((item) => item.id === activeSubSection) ?? null;

  if (currentSubItem) {
    const SubIcon = currentSubItem.icon;
    const isAnemia = currentSubItem.id === 'anemia';
    const handleBack = () => {
      if (isAnemia && anemiaMode !== 'intro') {
        setAnemiaMode('intro');
        setCasoParaEditar(null);
        return;
      }
      onSelectSubSection(null);
    };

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
            data-testid="button-back-detecta-section"
            onClick={handleBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {isAnemia && anemiaMode !== 'intro'
                ? 'Volver a opciones'
                : 'Volver a Detecta'}
            </span>
          </button>
        </div>
        <div className="flex-1">
          {currentSubItem.id === 'anemia' && (
            <>
              {anemiaMode === 'intro' && (
                <div className="mx-auto flex min-h-[420px] w-full max-w-3xl flex-col justify-center py-8">
                  <div className="mb-7 text-center">
                    <h2 className="font-[Montserrat] text-xl font-bold tracking-tight text-[#000077] sm:text-2xl">
                      Detecta-Anemia
                    </h2>
                    <p className="mt-2 text-sm text-[#4D4D51]">
                      Seleccione cómo desea continuar.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <button
                      type="button"
                      data-testid="button-create-detecta-anemia-ficha"
                      onClick={() => {
                        setCasoParaEditar(null);
                        setAnemiaMode('create');
                      }}
                      className="group relative flex min-h-36 flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[#FC7000]/40 bg-white px-6 py-8 text-center shadow-[0_6px_24px_-12px_rgba(252,112,0,0.24)] transition-all hover:-translate-y-0.5 hover:border-[#FC7000] hover:shadow-[0_12px_32px_-12px_rgba(252,112,0,0.32)]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 top-0 h-1.5 bg-gradient-to-r from-white via-[#FFAD5F] to-[#FC7000]"
                      />
                      <span className="font-[Montserrat] text-base font-semibold text-[#000077] group-hover:text-[#FC7000]">
                        Crear nueva ficha
                      </span>
                    </button>
                    <button
                      type="button"
                      data-testid="button-edit-detecta-anemia-ficha"
                      onClick={() => {
                        setCasoParaEditar(null);
                        setAnemiaMode('edit');
                      }}
                      className="group relative flex min-h-36 flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[#1367FF]/30 bg-white px-6 py-8 text-center shadow-[0_6px_24px_-12px_rgba(19,103,255,0.18)] transition-all hover:-translate-y-0.5 hover:border-[#1367FF] hover:shadow-[0_12px_32px_-12px_rgba(19,103,255,0.28)]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 top-0 h-1.5 bg-gradient-to-r from-white via-[#06CCCC] to-[#000077]"
                      />
                      <span className="font-[Montserrat] text-base font-semibold text-[#000077] group-hover:text-[#1367FF]">
                        Editar ficha existente
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {anemiaMode === 'create' && (
                <DetectaAnemiaForm
                  onContinueAcompanaAnemia={onContinueAcompanaAnemia}
                  onGoToGestionaAnemia={onGoToGestionaAnemia}
                />
              )}

              {anemiaMode === 'edit' && !casoParaEditar && (
                <div className="mx-auto w-full max-w-3xl">
                  <p
                    role="note"
                    className="mx-auto mt-5 max-w-3xl rounded-lg border border-[#1367FF]/20 bg-[#1367FF]/[0.04] px-4 py-3 text-sm text-[#4D4D51]"
                  >
                    Al abrir el caso se mostrará una ficha nueva en blanco con
                    sus datos básicos. Las respuestas anteriores todavía no se
                    guardan.
                  </p>
                  <GestionaAnemiaLookup
                    onManageCase={setCasoParaEditar}
                    actionLabel="Editar ficha"
                    participantes={participantes}
                    apoderados={apoderados}
                  />
                </div>
              )}

              {anemiaMode === 'edit' && casoParaEditar && (
                <DetectaAnemiaCaseEditor
                  key={casoParaEditar.numeroCaso}
                  caso={casoParaEditar}
                  onBack={() => setCasoParaEditar(null)}
                  onContinueAcompanaAnemia={onContinueAcompanaAnemia}
                  onGoToGestionaAnemia={onGoToGestionaAnemia}
                />
              )}
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Detecta"
      className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
    >
      <div className="pb-4 border-b border-[#000077]/10 flex items-center gap-3">
        <Activity className="w-5 h-5 text-[#FC7000] shrink-0" />
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
          Detecta
        </h1>
      </div>

      {/* Centered 4-button grid */}
      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-6">
          {DETECTA_BUTTONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAnemiaMode('intro');
                  setCasoParaEditar(null);
                  onSelectSubSection(item.id);
                }}
                className="group relative flex flex-col items-center justify-center gap-4 px-6 py-9 rounded-2xl bg-white border border-[#FC7000]/40 shadow-[0_6px_24px_-12px_rgba(252,112,0,0.24)] hover:border-[#FC7000] hover:shadow-[0_12px_32px_-12px_rgba(252,112,0,0.32)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer text-center overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-white via-[#FFAD5F] to-[#FC7000] group-hover:from-[#FC7000] group-hover:via-[#FFAD5F] group-hover:to-[#FC7000] transition-all"
                />
                <div className="w-12 h-12 rounded-xl bg-[#FC7000]/12 border border-[#FC7000]/30 group-hover:bg-[#FC7000] group-hover:border-[#FC7000] flex items-center justify-center transition-colors">
                  <Icon className="w-6 h-6 text-[#FC7000] group-hover:text-white transition-colors" />
                </div>
                <span className="font-[Montserrat] text-sm sm:text-base font-semibold text-[#000077] group-hover:text-[#FC7000] transition-colors leading-snug">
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
