import { useState, type ComponentType } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  FolderKanban,
  Hospital,
  Megaphone,
  Settings,
  UserCog,
} from 'lucide-react';
import CampanasAdmin from '@/components/sections/CampanasAdmin';
import ClientesAdmin from '@/components/sections/ClientesAdmin';
import EstablecimientosAdmin from '@/components/sections/EstablecimientosAdmin';
import ProgramasAdmin from '@/components/sections/ProgramasAdmin';
import ResponsablesAdmin from '@/components/sections/ResponsablesAdmin';
import UnidadesAdmin from '@/components/sections/UnidadesAdmin';

export type AdminSubSectionId =
  | 'clientes'
  | 'unidades_negocio'
  | 'programas'
  | 'campanas'
  | 'establecimientos_salud'
  | 'usuarios';

interface AdminButtonItem {
  id: AdminSubSectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const ADMIN_BUTTONS: AdminButtonItem[] = [
  { id: 'clientes', label: 'Clientes', icon: Building2 },
  { id: 'unidades_negocio', label: 'Unidades de negocio', icon: Briefcase },
  { id: 'programas', label: 'Programas', icon: FolderKanban },
  { id: 'campanas', label: 'Campañas', icon: Megaphone },
  { id: 'establecimientos_salud', label: 'Establecimientos de Salud', icon: Hospital },
  { id: 'usuarios', label: 'Usuarios', icon: UserCog },
];

interface AdministracionViewProps {
  activeSubSection: AdminSubSectionId | null;
  onSelectSubSection: (id: AdminSubSectionId | null) => void;
}

export default function AdministracionView({
  activeSubSection,
  onSelectSubSection,
}: AdministracionViewProps) {
  const [campanasInitialMode, setCampanasInitialMode] = useState<'list' | 'create'>('list');

  const currentSubItem =
    ADMIN_BUTTONS.find((item) => item.id === activeSubSection) ?? null;

  if (currentSubItem) {
    const SubIcon = currentSubItem.icon;
    return (
      <section
        aria-label={currentSubItem.label}
        className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
      >
        <div className="pb-4 border-b border-[#000077]/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SubIcon className="w-5 h-5 text-[#FC7000] shrink-0" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
              {currentSubItem.label}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setCampanasInitialMode('list');
              onSelectSubSection(null);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-[#000077] hover:bg-[#000077]/6 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Administración</span>
          </button>
        </div>
        {activeSubSection === 'clientes' ? (
          <ClientesAdmin />
        ) : activeSubSection === 'unidades_negocio' ? (
          <UnidadesAdmin />
        ) : activeSubSection === 'programas' ? (
          <ProgramasAdmin
            onCreateCampaign={() => {
              setCampanasInitialMode('create');
              onSelectSubSection('campanas');
            }}
          />
        ) : activeSubSection === 'campanas' ? (
          <CampanasAdmin
            initialMode={campanasInitialMode}
            onModeConsumed={() => setCampanasInitialMode('list')}
          />
        ) : activeSubSection === 'establecimientos_salud' ? (
          <EstablecimientosAdmin />
        ) : activeSubSection === 'usuarios' ? (
          <ResponsablesAdmin />
        ) : (
          <div className="flex-1" />
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Administración"
      className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
    >
      <div className="pb-4 border-b border-[#000077]/10 flex items-center gap-3">
        <Settings className="w-5 h-5 text-[#FC7000] shrink-0" />
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
          Administración
        </h1>
      </div>

      {/* Centered 6-button grid */}
      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ADMIN_BUTTONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSubSection(item.id)}
                className="group relative flex flex-col items-center justify-center gap-4 px-6 py-8 rounded-2xl bg-white border border-[#000077]/14 shadow-[0_6px_24px_-12px_rgba(0,0,119,0.14)] hover:border-[#1367FF] hover:shadow-[0_12px_32px_-12px_rgba(19,103,255,0.24)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer text-center overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1 bg-[#000077] group-hover:bg-[#FC7000] transition-colors"
                />
                <div className="w-12 h-12 rounded-xl bg-[#000077]/6 group-hover:bg-[#000077] flex items-center justify-center transition-colors">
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
