import { useState, type ComponentType } from 'react';
import { useLocation } from 'wouter';
import {
  Activity,
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from 'lucide-react';
import AcompanaView, {
  type AcompanaSubSectionId,
} from '@/components/sections/AcompanaView';
import AdministracionView, {
  type AdminSubSectionId,
} from '@/components/sections/AdministracionView';
import AlertasView, {
  type AlertasSubSectionId,
} from '@/components/sections/AlertasView';
import CierreView, {
  type CierreSubSectionId,
} from '@/components/sections/CierreView';
import DetectaView, {
  type DetectaSubSectionId,
} from '@/components/sections/DetectaView';
import GestionaView, {
  type GestionaSubSectionId,
} from '@/components/sections/GestionaView';
import PadronView, {
  type PadronSelection,
} from '@/components/sections/PadronView';

export type MenuSectionId =
  | 'administracion'
  | 'padron'
  | 'detecta'
  | 'gestiona'
  | 'acompana'
  | 'alertas'
  | 'cierre'
  | 'reporta';

interface MenuItem {
  id: MenuSectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const MENU_ITEMS: MenuItem[] = [
  { id: 'administracion', label: 'Administración', icon: Settings },
  { id: 'padron', label: 'Padrón', icon: Users },
  { id: 'detecta', label: 'Detecta', icon: Activity },
  { id: 'gestiona', label: 'Gestiona', icon: ClipboardList },
  { id: 'acompana', label: 'Acompaña', icon: HeartHandshake },
  { id: 'alertas', label: 'Alertas', icon: Bell },
  { id: 'cierre', label: 'Cierre', icon: CheckCircle2 },
  { id: 'reporta', label: 'Reporta', icon: BarChart3 },
];

export default function Home({
  initialSection,
  initialDetectaSubSection,
}: {
  initialSection?: MenuSectionId;
  initialDetectaSubSection?: DetectaSubSectionId;
}) {
  const [, setLocation] = useLocation();
  const [activeSection, setActiveSection] = useState<MenuSectionId | null>(
    initialSection ?? null,
  );
  const [activeAdminSubSection, setActiveAdminSubSection] =
    useState<AdminSubSectionId | null>(null);
  const [padronSelection, setPadronSelection] =
    useState<PadronSelection | null>(null);
  const [activeDetectaSubSection, setActiveDetectaSubSection] =
    useState<DetectaSubSectionId | null>(initialDetectaSubSection ?? null);
  const [activeGestionaSubSection, setActiveGestionaSubSection] =
    useState<GestionaSubSectionId | null>(null);
  const [activeAcompanaSubSection, setActiveAcompanaSubSection] =
    useState<AcompanaSubSectionId | null>(null);
  const [activeAlertasSubSection, setActiveAlertasSubSection] =
    useState<AlertasSubSectionId | null>(null);
  const [activeCierreSubSection, setActiveCierreSubSection] =
    useState<CierreSubSectionId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const logoSrc = `${import.meta.env.BASE_URL}logo-sistemas-analiticos.png`;
  const currentItem = MENU_ITEMS.find((item) => item.id === activeSection) ?? null;

  function handleSelectSection(id: MenuSectionId) {
    setActiveSection(id);
    if (id === 'administracion') {
      setActiveAdminSubSection(null);
    }
    if (id === 'padron') {
      setPadronSelection(null);
    }
    if (id === 'detecta') {
      setActiveDetectaSubSection(null);
    }
    if (id === 'gestiona') {
      setActiveGestionaSubSection(null);
    }
    if (id === 'acompana') {
      setActiveAcompanaSubSection(null);
    }
    if (id === 'alertas') {
      setActiveAlertasSubSection(null);
    }
    if (id === 'cierre') {
      setActiveCierreSubSection(null);
    }
    setMobileMenuOpen(false);
  }

  function handleLogout() {
    setLocation('/');
  }

  function handleContinueAcompanaAnemia() {
    setActiveAcompanaSubSection('anemia');
    setActiveSection('acompana');
    setMobileMenuOpen(false);
  }

  function handleGoToGestionaAnemia() {
    setActiveGestionaSubSection('anemia');
    setActiveSection('gestiona');
    setMobileMenuOpen(false);
  }

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#000077] text-white select-none">
      {/* Brand header inside sidebar */}
      <div className="px-6 pt-6 pb-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <span className="font-[Montserrat] text-base font-bold tracking-wide text-white">
            SISA Salud
          </span>
          <div className="mt-1.5 flex items-center gap-1" aria-hidden="true">
            <span className="h-0.5 w-8 rounded-full bg-[#FC7000]" />
            <span className="h-0.5 w-3 rounded-full bg-[#06CCCC]" />
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Cerrar menú"
          className="md:hidden p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Eight navigation items */}
      <nav aria-label="Menú principal" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSection(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full relative flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer text-left ${
                isActive
                  ? 'bg-white text-[#000077] font-semibold shadow-sm'
                  : 'text-white/90 hover:bg-white/10 hover:text-white'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#FC7000]"
                />
              )}
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#FC7000]' : 'text-[#06CCCC]'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom logout action */}
      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0 text-white/70" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-white flex flex-col">
      {/* Top corporate accent bar */}
      <div className="w-full h-1.5 flex shrink-0" aria-hidden="true">
        <div className="bg-[#000077] flex-[65]" />
        <div className="bg-[#1367FF] flex-[18]" />
        <div className="bg-[#06CCCC] flex-[10]" />
        <div className="bg-[#FC7000] flex-[7]" />
      </div>

      <div className="flex-1 flex min-h-0 relative">
        {/* Persistent desktop left-hand menu */}
        <aside className="hidden md:block w-64 shrink-0 border-r border-[#000077]/10">
          {sidebarContent}
        </aside>

        {/* Mobile slide-over drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-[#000077]/40 backdrop-blur-[1px]"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative w-64 max-w-[80vw] h-full shadow-2xl z-10">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Right side: top header with logo in top-right + blank center canvas */}
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          <header className="w-full px-6 sm:px-8 md:px-10 py-4 flex items-center justify-between gap-4 border-b border-[#000077]/8 shrink-0">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menú"
                className="md:hidden p-2 -ml-2 rounded-lg text-[#000077] hover:bg-[#000077]/8 transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>

            <div className="py-1 px-2">
              <img
                src={logoSrc}
                alt="Sistemas Analíticos"
                className="h-9 sm:h-11 md:h-12 w-auto object-contain select-none"
              />
            </div>
          </header>

          {/* Center workspace: blank by default; opens selected section when pressed */}
          <main className="flex-1 flex flex-col p-6 sm:p-8 md:p-10 bg-white">
            {activeSection === 'administracion' ? (
              <AdministracionView
                activeSubSection={activeAdminSubSection}
                onSelectSubSection={setActiveAdminSubSection}
              />
            ) : activeSection === 'padron' ? (
              <PadronView
                selection={padronSelection}
                onSelect={setPadronSelection}
              />
            ) : activeSection === 'detecta' ? (
              <DetectaView
                activeSubSection={activeDetectaSubSection}
                onSelectSubSection={setActiveDetectaSubSection}
                onContinueAcompanaAnemia={handleContinueAcompanaAnemia}
                onGoToGestionaAnemia={handleGoToGestionaAnemia}
              />
            ) : activeSection === 'gestiona' ? (
              <GestionaView
                activeSubSection={activeGestionaSubSection}
                onSelectSubSection={setActiveGestionaSubSection}
                onContinueAcompanaAnemia={handleContinueAcompanaAnemia}
              />
            ) : activeSection === 'acompana' ? (
              <AcompanaView
                activeSubSection={activeAcompanaSubSection}
                onSelectSubSection={setActiveAcompanaSubSection}
              />
            ) : activeSection === 'alertas' ? (
              <AlertasView
                activeSubSection={activeAlertasSubSection}
                onSelectSubSection={setActiveAlertasSubSection}
              />
            ) : activeSection === 'cierre' ? (
              <CierreView
                activeSubSection={activeCierreSubSection}
                onSelectSubSection={setActiveCierreSubSection}
              />
            ) : (
              currentItem && (
                <section
                  key={currentItem.id}
                  aria-label={currentItem.label}
                  className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
                >
                  <div className="pb-4 border-b border-[#000077]/10 flex items-center gap-3">
                    <currentItem.icon className="w-5 h-5 text-[#FC7000] shrink-0" />
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
                      {currentItem.label}
                    </h1>
                  </div>
                  <div className="flex-1" />
                </section>
              )
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
