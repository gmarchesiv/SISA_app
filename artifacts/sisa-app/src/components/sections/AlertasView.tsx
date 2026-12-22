import { useState, type ComponentType } from 'react';
import {
  getListResponsablesQueryKey,
  useListResponsables,
} from '@workspace/api-client-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  CalendarClock,
  ListTodo,
} from 'lucide-react';

export type AlertasSubSectionId =
  | 'casos_criticos'
  | 'pendientes'
  | 'proximas_actividades';

interface AlertasButtonItem {
  id: AlertasSubSectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const ALERTAS_BUTTONS: AlertasButtonItem[] = [
  { id: 'casos_criticos', label: 'Casos críticos', icon: AlertTriangle },
  { id: 'pendientes', label: 'Pendientes', icon: ListTodo },
  {
    id: 'proximas_actividades',
    label: 'Próximas actividades',
    icon: CalendarClock,
  },
];

const ALERTAS_TABLAS = [
  'Anemia',
  'Dengue',
  'Tuberculosis',
  'Diabetes e Hipertensión',
] as const;

const ALERTAS_COLUMNAS = [
  'Nº Caso',
  'Nombre',
  'Apellidos',
  'Telefono',
  'Fase',
  'Motivo',
  'Estatus',
  'Responsable EESS',
  'Telefono EESS',
  'Responsable SISA',
] as const;

const ALERTAS_PROXIMAS_COLUMNAS = ALERTAS_COLUMNAS.filter(
  (columna) => columna !== 'Responsable SISA',
);

interface AlertasViewProps {
  activeSubSection: AlertasSubSectionId | null;
  onSelectSubSection: (id: AlertasSubSectionId | null) => void;
}

export default function AlertasView({
  activeSubSection,
  onSelectSubSection,
}: AlertasViewProps) {
  const responsablesQuery = useListResponsables({
    query: {
      enabled: activeSubSection === 'proximas_actividades',
      queryKey: getListResponsablesQueryKey(),
    },
  });
  const [selectedResponsableId, setSelectedResponsableId] = useState('');
  const currentSubItem =
    ALERTAS_BUTTONS.find((item) => item.id === activeSubSection) ?? null;

  if (currentSubItem) {
    const SubIcon = currentSubItem.icon;
    const tableIdPrefix =
      activeSubSection === 'pendientes' ? 'pendientes' : 'casos-criticos';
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
            <span>Volver a Alertas</span>
          </button>
        </div>
        {activeSubSection === 'casos_criticos' ||
        activeSubSection === 'pendientes' ? (
          <div className="flex-1 space-y-6 py-6">
            {ALERTAS_TABLAS.map((nombreTabla, tableIndex) => (
              <section
                key={nombreTabla}
                aria-labelledby={`${tableIdPrefix}-tabla-${tableIndex}`}
                className="overflow-hidden rounded-xl border border-[#000077]/15 bg-white shadow-sm"
                data-testid={`table-container-${tableIdPrefix}-${tableIndex}`}
              >
                <h2
                  id={`${tableIdPrefix}-tabla-${tableIndex}`}
                  className="border-b border-[#000077]/10 px-4 py-3 font-[Montserrat] text-base font-semibold text-[#000077] sm:px-5"
                >
                  {nombreTabla}
                </h2>
                <div className="overflow-x-auto">
                  <table
                    className="w-full min-w-[760px] border-collapse text-left text-sm"
                    aria-label={`${currentSubItem.label} de ${nombreTabla}`}
                    data-testid={`table-${tableIdPrefix}-${tableIndex}`}
                  >
                    <thead className="bg-[#000077]/5 text-[#000077]">
                      <tr>
                        {ALERTAS_COLUMNAS.map((columna) => (
                          <th
                            key={columna}
                            scope="col"
                            className="whitespace-nowrap px-4 py-3 font-semibold sm:px-5"
                          >
                            {columna}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        aria-label="Fila vacía"
                        className="h-14 border-t border-[#000077]/10"
                        data-testid={`row-vacia-${tableIdPrefix}-${tableIndex}`}
                      >
                        {ALERTAS_COLUMNAS.map((columna) => (
                          <td
                            key={columna}
                            className="px-4 py-3 sm:px-5"
                            aria-label={`${columna}: vacío`}
                          />
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        ) : activeSubSection === 'proximas_actividades' ? (
          <div className="flex-1 space-y-6 py-6">
            <div className="w-full max-w-md space-y-2">
              <label
                htmlFor="alertas-responsable-select"
                className="text-sm font-medium text-[#000077]"
              >
                Responsable
              </label>
              <Select
                value={selectedResponsableId}
                onValueChange={setSelectedResponsableId}
                disabled={
                  responsablesQuery.isLoading ||
                  responsablesQuery.isError ||
                  (responsablesQuery.data?.length ?? 0) === 0
                }
              >
                <SelectTrigger
                  id="alertas-responsable-select"
                  className="h-11 border-[#000077]/25 bg-white text-[#000077]"
                  data-testid="select-responsable-proximas-actividades"
                >
                  <SelectValue
                    placeholder={
                      responsablesQuery.isLoading
                        ? 'Cargando responsables...'
                        : 'Seleccione un responsable'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {(responsablesQuery.data ?? []).map((responsable) => (
                    <SelectItem
                      key={responsable.id}
                      value={String(responsable.id)}
                    >
                      {`${responsable.nombre} ${responsable.apellido}`.trim()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {responsablesQuery.isError ? (
                <p
                  className="text-sm text-red-700"
                  data-testid="error-responsables-proximas-actividades"
                  role="status"
                >
                  No se pudieron cargar los responsables.
                </p>
              ) : null}
              {!responsablesQuery.isLoading &&
              !responsablesQuery.isError &&
              (responsablesQuery.data?.length ?? 0) === 0 ? (
                <p
                  className="text-sm text-[#4D4D51]"
                  data-testid="empty-responsables-proximas-actividades"
                >
                  No hay responsables registrados.
                </p>
              ) : null}
            </div>
            {ALERTAS_TABLAS.map((nombreTabla, tableIndex) => (
              <section
                key={nombreTabla}
                aria-labelledby={`proximas-actividades-tabla-${tableIndex}`}
                className="overflow-hidden rounded-xl border border-[#000077]/15 bg-white shadow-sm"
                data-testid={`table-container-proximas-actividades-${tableIndex}`}
              >
                <h2
                  id={`proximas-actividades-tabla-${tableIndex}`}
                  className="border-b border-[#000077]/10 px-4 py-3 font-[Montserrat] text-base font-semibold text-[#000077] sm:px-5"
                >
                  {nombreTabla}
                </h2>
                <div className="overflow-x-auto">
                  <table
                    className="w-full min-w-[760px] border-collapse text-left text-sm"
                    aria-label={`Próximas actividades de ${nombreTabla}`}
                    data-testid={`table-proximas-actividades-${tableIndex}`}
                  >
                    <thead className="bg-[#000077]/5 text-[#000077]">
                      <tr>
                        {ALERTAS_PROXIMAS_COLUMNAS.map((columna) => (
                          <th
                            key={columna}
                            scope="col"
                            className="whitespace-nowrap px-4 py-3 font-semibold sm:px-5"
                          >
                            {columna}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        aria-label="Fila vacía"
                        className="h-14 border-t border-[#000077]/10"
                        data-testid={`row-vacia-proximas-actividades-${tableIndex}`}
                      >
                        {ALERTAS_PROXIMAS_COLUMNAS.map((columna) => (
                          <td
                            key={columna}
                            className="px-4 py-3 sm:px-5"
                            aria-label={`${columna}: vacío`}
                          />
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="flex-1" />
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Alertas"
      className="w-full max-w-5xl mx-auto flex-1 flex flex-col"
    >
      <div className="pb-4 border-b border-[#000077]/10 flex items-center gap-3">
        <Bell className="w-5 h-5 text-[#FC7000] shrink-0" />
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#000077]">
          Alertas
        </h1>
      </div>

      {/* Centered 3-button layout with blue borders */}
      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-3xl flex flex-wrap items-stretch justify-center gap-5">
          {ALERTAS_BUTTONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSubSection(item.id)}
                className="group relative w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)] flex flex-col items-center justify-center gap-4 px-6 py-8 rounded-2xl bg-white border-2 border-[#000077]/35 shadow-[0_6px_24px_-12px_rgba(0,0,119,0.18)] hover:border-[#1367FF] hover:shadow-[0_12px_32px_-12px_rgba(19,103,255,0.28)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer text-center overflow-hidden"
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
